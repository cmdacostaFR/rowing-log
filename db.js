/**
 * Rowing Log - IndexedDB Module
 * Handles all database operations for rowing sessions
 */

const RowingDB = (function() {
    const DB_NAME = 'RowingLogDB';
    const DB_VERSION = 1;
    let db = null;

    const STORES = {
        SESSIONS: 'sessions'
    };

    /**
     * Generate a UUID v4
     */
    function generateId() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    /**
     * Initialize the database
     */
    function init() {
        return new Promise((resolve, reject) => {
            if (db) {
                resolve(db);
                return;
            }

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                reject(new Error('Impossible d\'ouvrir la base de données'));
            };

            request.onsuccess = (event) => {
                db = event.target.result;
                console.log('Rowing Log DB initialized');
                resolve(db);
            };

            request.onupgradeneeded = (event) => {
                const database = event.target.result;

                if (!database.objectStoreNames.contains(STORES.SESSIONS)) {
                    const sessionStore = database.createObjectStore(STORES.SESSIONS, { keyPath: 'id' });
                    sessionStore.createIndex('date', 'date', { unique: false });
                    sessionStore.createIndex('dateCrea', 'dateCrea', { unique: false });
                }

                console.log('Database schema created');
            };
        });
    }

    /**
     * Get a transaction and store
     */
    function getStore(mode = 'readonly') {
        const transaction = db.transaction(STORES.SESSIONS, mode);
        return transaction.objectStore(STORES.SESSIONS);
    }

    // ========================================
    // SESSIONS CRUD
    // ========================================

    /**
     * Create a new session
     */
    function createSession(sessionData) {
        return new Promise((resolve, reject) => {
            const store = getStore('readwrite');
            const now = new Date().toISOString();

            const session = {
                id: generateId(),
                date: sessionData.date,           // ISO date string
                temps: sessionData.temps,          // minutes
                tp500: sessionData.tp500 || '',    // tempo /500m "M:SS"
                distance: sessionData.distance,    // meters
                cadence: sessionData.cadence,      // strokes/min
                fcm: sessionData.fcm,             // avg heart rate
                fcmax: sessionData.fcmax,          // max heart rate
                dateCrea: now,
                dateModif: now
            };

            const request = store.add(session);

            request.onsuccess = () => resolve(session);
            request.onerror = () => reject(new Error('Erreur lors de la création de la séance'));
        });
    }

    /**
     * Get a session by ID
     */
    function getSession(id) {
        return new Promise((resolve, reject) => {
            const store = getStore();
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(new Error('Erreur lors de la récupération de la séance'));
        });
    }

    /**
     * Get all sessions sorted by date descending
     */
    function getAllSessions() {
        return new Promise((resolve, reject) => {
            const store = getStore();
            const request = store.getAll();

            request.onsuccess = () => {
                const sessions = request.result || [];
                // Sort by date descending (most recent first)
                sessions.sort((a, b) => new Date(b.date) - new Date(a.date));
                resolve(sessions);
            };
            request.onerror = () => reject(new Error('Erreur lors de la récupération des séances'));
        });
    }

    /**
     * Update a session
     */
    function updateSession(session) {
        return new Promise((resolve, reject) => {
            const store = getStore('readwrite');
            session.dateModif = new Date().toISOString();

            const request = store.put(session);

            request.onsuccess = () => resolve(session);
            request.onerror = () => reject(new Error('Erreur lors de la mise à jour de la séance'));
        });
    }

    /**
     * Delete a session
     */
    function deleteSession(id) {
        return new Promise((resolve, reject) => {
            const store = getStore('readwrite');
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(new Error('Erreur lors de la suppression de la séance'));
        });
    }

    /**
     * Convert tp500 string "M:SS" to total seconds
     */
    function tp500ToSeconds(tp500) {
        if (!tp500 || typeof tp500 !== 'string') return 0;
        const parts = tp500.split(':');
        if (parts.length !== 2) return 0;
        const min = parseInt(parts[0], 10) || 0;
        const sec = parseInt(parts[1], 10) || 0;
        return min * 60 + sec;
    }

    /**
     * Convert seconds to tp500 string "M:SS"
     */
    function secondsToTp500(totalSec) {
        if (!totalSec || totalSec <= 0) return '';
        const min = Math.floor(totalSec / 60);
        const sec = Math.round(totalSec % 60);
        return `${min}:${String(sec).padStart(2, '0')}`;
    }

    /**
     * Aggregate sessions by date: sessions with the same date (JJ/MM/AAAA)
     * are merged into a single entry with summed temps/distance and averaged metrics.
     */
    function aggregateByDate(sessions) {
        const dateMap = {};

        sessions.forEach(s => {
            // Extract date key (YYYY-MM-DD) ignoring time
            const d = new Date(s.date);
            const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

            if (!dateMap[key]) {
                dateMap[key] = {
                    date: s.date,
                    dateKey: key,
                    temps: 0,
                    distance: 0,
                    cadenceSum: 0, cadenceCount: 0,
                    fcmSum: 0, fcmCount: 0,
                    fcmaxSum: 0, fcmaxCount: 0,
                    tp500Sum: 0, tp500Count: 0,
                    count: 0
                };
            }

            const agg = dateMap[key];
            agg.temps += (s.temps || 0);
            agg.distance += (s.distance || 0);
            if (s.cadence > 0) { agg.cadenceSum += s.cadence; agg.cadenceCount++; }
            if (s.fcm > 0) { agg.fcmSum += s.fcm; agg.fcmCount++; }
            if (s.fcmax > 0) { agg.fcmaxSum += s.fcmax; agg.fcmaxCount++; }
            const tp500sec = tp500ToSeconds(s.tp500);
            if (tp500sec > 0) { agg.tp500Sum += tp500sec; agg.tp500Count++; }
            agg.count++;
        });

        return Object.values(dateMap).map(agg => ({
            date: agg.date,
            dateKey: agg.dateKey,
            temps: agg.temps,
            distance: agg.distance,
            cadence: agg.cadenceCount > 0 ? Math.round(agg.cadenceSum / agg.cadenceCount) : 0,
            fcm: agg.fcmCount > 0 ? Math.round(agg.fcmSum / agg.fcmCount) : 0,
            fcmax: agg.fcmaxCount > 0 ? Math.round(agg.fcmaxSum / agg.fcmaxCount) : 0,
            tp500: agg.tp500Count > 0 ? secondsToTp500(agg.tp500Sum / agg.tp500Count) : '',
            sessionCount: agg.count
        })).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    /**
     * Calculate statistics from all sessions
     * Sessions with the same date are aggregated into one for chart/stats.
     */
    async function getStats() {
        const sessions = await getAllSessions();

        if (sessions.length === 0) {
            return {
                total: 0,
                distanceTotale: 0,
                tempsTotalMin: 0,
                distanceMoyenne: 0,
                tempsMoyen: 0,
                cadenceMoyenne: 0,
                fcmMoyenne: 0,
                fcmaxMoyenne: 0,
                tp500Moyenne: '',
                vitesseMoyenne: 0,
                meilleureDistance: 0,
                meilleurTemps: 0,
                sessions: [],
                aggregated: []
            };
        }

        // Aggregate by date for chart and date-based stats
        const aggregated = aggregateByDate(sessions);

        const total = sessions.length;
        const distanceTotale = sessions.reduce((sum, s) => sum + (s.distance || 0), 0);
        const tempsTotalMin = sessions.reduce((sum, s) => sum + (s.temps || 0), 0);

        const sessionsAvecCadence = sessions.filter(s => s.cadence > 0);
        const sessionsAvecFcm = sessions.filter(s => s.fcm > 0);
        const sessionsAvecFcmax = sessions.filter(s => s.fcmax > 0);
        const sessionsAvecDistance = sessions.filter(s => s.distance > 0);
        const sessionsAvecTemps = sessions.filter(s => s.temps > 0);

        const cadenceMoyenne = sessionsAvecCadence.length > 0
            ? Math.round(sessionsAvecCadence.reduce((sum, s) => sum + s.cadence, 0) / sessionsAvecCadence.length)
            : 0;

        const fcmMoyenne = sessionsAvecFcm.length > 0
            ? Math.round(sessionsAvecFcm.reduce((sum, s) => sum + s.fcm, 0) / sessionsAvecFcm.length)
            : 0;

        const fcmaxMoyenne = sessionsAvecFcmax.length > 0
            ? Math.round(sessionsAvecFcmax.reduce((sum, s) => sum + s.fcmax, 0) / sessionsAvecFcmax.length)
            : 0;

        // Tp500 moyenne
        const sessionsAvecTp500 = sessions.filter(s => tp500ToSeconds(s.tp500) > 0);
        const tp500Moyenne = sessionsAvecTp500.length > 0
            ? secondsToTp500(sessionsAvecTp500.reduce((sum, s) => sum + tp500ToSeconds(s.tp500), 0) / sessionsAvecTp500.length)
            : '';

        const distanceMoyenne = sessionsAvecDistance.length > 0
            ? Math.round(distanceTotale / sessionsAvecDistance.length)
            : 0;

        const tempsMoyen = sessionsAvecTemps.length > 0
            ? Math.round(tempsTotalMin / sessionsAvecTemps.length)
            : 0;

        // Vitesse moyenne en m/min
        const sessionsAvecVitesse = sessions.filter(s => s.distance > 0 && s.temps > 0);
        const vitesseMoyenne = sessionsAvecVitesse.length > 0
            ? Math.round(sessionsAvecVitesse.reduce((sum, s) => sum + (s.distance / s.temps), 0) / sessionsAvecVitesse.length)
            : 0;

        const meilleureDistance = sessionsAvecDistance.length > 0
            ? Math.max(...sessionsAvecDistance.map(s => s.distance))
            : 0;

        const meilleurTemps = sessionsAvecTemps.length > 0
            ? Math.max(...sessionsAvecTemps.map(s => s.temps))
            : 0;

        return {
            total,
            distanceTotale,
            tempsTotalMin,
            distanceMoyenne,
            tempsMoyen,
            cadenceMoyenne,
            fcmMoyenne,
            fcmaxMoyenne,
            tp500Moyenne,
            vitesseMoyenne,
            meilleureDistance,
            meilleurTemps,
            sessions,
            aggregated
        };
    }

    /**
     * Export all data for backup
     */
    async function exportAllData() {
        const sessions = await getAllSessions();
        return {
            version: DB_VERSION,
            exportDate: new Date().toISOString(),
            sessions: sessions
        };
    }

    /**
     * Import sessions from backup data
     */
    async function importSessions(sessions) {
        let imported = 0;
        let errors = 0;

        for (const session of sessions) {
            try {
                const store = getStore('readwrite');
                // Ensure the session has an ID
                if (!session.id) {
                    session.id = generateId();
                }
                await new Promise((resolve, reject) => {
                    const request = store.put(session);
                    request.onsuccess = () => resolve();
                    request.onerror = () => reject();
                });
                imported++;
            } catch (e) {
                errors++;
            }
        }

        return { imported, errors };
    }

    /**
     * Clear all data
     */
    function clearAll() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORES.SESSIONS, 'readwrite');
            transaction.objectStore(STORES.SESSIONS).clear();

            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(new Error('Erreur lors de la réinitialisation'));
        });
    }

    // Public API
    return {
        init,
        generateId,
        createSession,
        getSession,
        getAllSessions,
        updateSession,
        deleteSession,
        getStats,
        exportAllData,
        importSessions,
        clearAll
    };
})();

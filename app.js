/**
 * Rowing Log - Main Application
 * Handles UI, navigation, inline editing, stats, and user interactions
 */

const RowingApp = (function() {
    let currentView = 'list';
    let confirmCallback = null;
    let editingRowId = null; // Track which row is being edited
    let isAddingNew = false; // Track if a new row is being added

    // ========================================
    // INITIALIZATION
    // ========================================

    async function init() {
        try {
            await RowingDB.init();
            setupEventListeners();
            await loadSessionsList();
            console.log('Rowing Log initialized');
        } catch (error) {
            console.error('Failed to initialize:', error);
            showToast('Erreur d\'initialisation', 'error');
        }
    }

    function setupEventListeners() {
        // Navigation
        document.getElementById('btn-back').addEventListener('click', goBack);
        document.getElementById('btn-stats').addEventListener('click', () => showView('stats'));
        document.getElementById('btn-settings').addEventListener('click', () => showView('settings'));

        // Add session buttons
        document.getElementById('btn-new-session').addEventListener('click', addNewSessionRow);
        document.getElementById('btn-add-empty').addEventListener('click', addNewSessionRow);

        // Export buttons
        document.getElementById('btn-export-csv').addEventListener('click', handleExportCSV);
        document.getElementById('btn-export-md').addEventListener('click', handleExportMarkdown);
        document.getElementById('btn-export-json').addEventListener('click', handleExportJSON);

        // Import
        document.getElementById('btn-import-backup').addEventListener('click', () => {
            document.getElementById('input-import-backup').click();
        });
        document.getElementById('input-import-backup').addEventListener('change', handleImportBackup);

        // Clear all
        document.getElementById('btn-clear-all').addEventListener('click', handleClearAll);

        // Confirm modal
        document.getElementById('btn-confirm-cancel').addEventListener('click', closeConfirmModal);
        document.getElementById('btn-confirm-ok').addEventListener('click', executeConfirmAction);
    }

    // ========================================
    // VIEW MANAGEMENT
    // ========================================

    function showView(viewName) {
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
            v.classList.add('hidden');
        });

        const view = document.getElementById(`view-${viewName}`);
        if (view) {
            view.classList.remove('hidden');
            view.classList.add('active');
        }

        const backBtn = document.getElementById('btn-back');
        const title = document.getElementById('header-title');

        if (viewName === 'list') {
            backBtn.classList.add('hidden');
            title.textContent = 'Rowing Log';
        } else {
            backBtn.classList.remove('hidden');
            switch (viewName) {
                case 'stats':
                    title.textContent = 'Statistiques';
                    updateStatsView();
                    break;
                case 'settings':
                    title.textContent = 'Paramètres';
                    updateSettingsStats();
                    break;
            }
        }

        currentView = viewName;
    }

    function goBack() {
        // Cancel any active edit
        cancelEdit();
        showView('list');
        loadSessionsList();
    }

    // ========================================
    // SESSIONS LIST
    // ========================================

    async function loadSessionsList() {
        try {
            const sessions = await RowingDB.getAllSessions();
            renderSessionsTable(sessions);
            updateResultsCount(sessions.length);
        } catch (error) {
            console.error('Error loading sessions:', error);
            showToast('Erreur de chargement', 'error');
        }
    }

    function updateResultsCount(count) {
        const text = count === 0 ? '' : count === 1 ? '1 séance' : `${count} séances`;
        document.getElementById('results-count').textContent = text;
    }

    function renderSessionsTable(sessions) {
        const tbody = document.getElementById('sessions-body');
        const emptyState = document.getElementById('empty-state');
        const tableContainer = document.querySelector('.table-container');

        if (sessions.length === 0 && !isAddingNew) {
            tbody.innerHTML = '';
            emptyState.classList.remove('hidden');
            tableContainer.style.display = 'none';
            return;
        }

        emptyState.classList.add('hidden');
        tableContainer.style.display = '';

        tbody.innerHTML = sessions.map(session => createSessionRow(session)).join('');

        // Add event listeners to action buttons
        tbody.querySelectorAll('.btn-edit-row').forEach(btn => {
            btn.addEventListener('click', () => startEditRow(btn.dataset.id));
        });

        tbody.querySelectorAll('.btn-delete-row').forEach(btn => {
            btn.addEventListener('click', () => handleDeleteSession(btn.dataset.id));
        });
    }

    function createSessionRow(session) {
        const dateFormatted = formatDateDisplay(session.date);
        return `
            <tr data-id="${session.id}">
                <td class="col-date">${escapeHtml(dateFormatted)}</td>
                <td class="col-temps">${session.temps || ''}</td>
                <td class="col-tp500">${escapeHtml(session.tp500 || '')}</td>
                <td class="col-distance">${session.distance || ''}</td>
                <td class="col-cadence">${session.cadence || ''}</td>
                <td class="col-fcm">${session.fcm || ''}</td>
                <td class="col-fcmax">${session.fcmax || ''}</td>
                <td class="col-actions">
                    <div class="row-actions">
                        <button class="btn-row btn-edit-row" data-id="${session.id}" title="Modifier" aria-label="Modifier">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        </button>
                        <button class="btn-row btn-delete-row" data-id="${session.id}" title="Supprimer" aria-label="Supprimer">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // ========================================
    // ADD NEW SESSION (INLINE)
    // ========================================

    function addNewSessionRow() {
        // Cancel any existing edit/add without reloading
        cleanupEditState();

        isAddingNew = true;
        const tbody = document.getElementById('sessions-body');
        const emptyState = document.getElementById('empty-state');
        const tableContainer = document.querySelector('.table-container');

        emptyState.classList.add('hidden');
        tableContainer.style.display = '';

        const today = formatDateInput(new Date());

        const newRow = document.createElement('tr');
        newRow.id = 'row-new';
        newRow.classList.add('row-editing');
        newRow.innerHTML = `
            <td class="col-date">
                <input type="text" class="input-date" id="new-date" value="${today}" maxlength="10" placeholder="JJ/MM/AAAA" aria-label="Date">
            </td>
            <td class="col-temps">
                <input type="number" class="input-temps" id="new-temps" value="20" min="0" max="100" aria-label="Temps en minutes">
            </td>
            <td class="col-tp500">
                <input type="text" class="input-tp500" id="new-tp500" maxlength="4" placeholder="M:SS" aria-label="Temps moyen /500m">
            </td>
            <td class="col-distance">
                <input type="number" class="input-distance" id="new-distance" min="0" max="9999" placeholder="0000" aria-label="Distance en mètres">
            </td>
            <td class="col-cadence">
                <input type="number" class="input-cadence" id="new-cadence" value="18" min="0" max="99" aria-label="Cadence">
            </td>
            <td class="col-fcm">
                <input type="number" class="input-fcm" id="new-fcm" value="120" min="0" max="999" aria-label="FCM">
            </td>
            <td class="col-fcmax">
                <input type="number" class="input-fcmax" id="new-fcmax" min="0" max="999" placeholder="" aria-label="FCMax">
            </td>
            <td class="col-actions">
                <div class="row-actions">
                    <button class="btn-row btn-save-row" id="btn-save-new" title="Enregistrer" aria-label="Enregistrer">
                        <svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
                    </button>
                    <button class="btn-row btn-cancel-row" id="btn-cancel-new" title="Annuler" aria-label="Annuler">
                        <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>
                    </button>
                </div>
            </td>
        `;

        // Insert at the top of tbody (after header, before existing rows)
        tbody.insertBefore(newRow, tbody.firstChild);

        // Focus on the distance field (first field that needs manual input)
        const distanceInput = document.getElementById('new-distance');
        if (distanceInput) {
            distanceInput.focus();
        }

        // Event listeners
        document.getElementById('btn-save-new').addEventListener('click', saveNewSession);
        document.getElementById('btn-cancel-new').addEventListener('click', cancelNew);

        // Enter key to save
        newRow.querySelectorAll('input').forEach(input => {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    saveNewSession();
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    cancelNew();
                }
            });
        });

        // Date input: digits only with auto-slashes, select on focus
        setupDateInput(document.getElementById('new-date'));

        // Tp500 input formatting
        const tp500Input = document.getElementById('new-tp500');
        tp500Input.addEventListener('input', handleTp500Input);
        tp500Input.addEventListener('focus', () => tp500Input.select());

        // All numeric inputs: select content on focus (don't erase default values)
        newRow.querySelectorAll('input[type="number"]').forEach(input => {
            input.addEventListener('focus', () => input.select());
        });
    }

    async function saveNewSession() {
        const data = {
            date: document.getElementById('new-date').value,
            temps: parseInt(document.getElementById('new-temps').value) || 0,
            tp500: document.getElementById('new-tp500').value.trim(),
            distance: parseInt(document.getElementById('new-distance').value) || 0,
            cadence: parseInt(document.getElementById('new-cadence').value) || 0,
            fcm: parseInt(document.getElementById('new-fcm').value) || 0,
            fcmax: parseInt(document.getElementById('new-fcmax').value) || 0
        };

        // Validate
        const errors = validateSessionData(data);
        if (errors.length > 0) {
            highlightErrors(errors, 'new');
            showToast(errors[0], 'error');
            return;
        }

        // Convert date to ISO (fallback to today if empty/invalid)
        const parsedDate = parseDateInput(data.date);
        data.date = parsedDate || new Date().toISOString();

        try {
            await RowingDB.createSession(data);
            isAddingNew = false;
            showToast('Séance enregistrée', 'success');
            await loadSessionsList();
        } catch (error) {
            console.error('Error saving session:', error);
            showToast('Erreur d\'enregistrement', 'error');
        }
    }

    function cancelNew() {
        isAddingNew = false;
        const newRow = document.getElementById('row-new');
        if (newRow) {
            newRow.remove();
        }
        // If no sessions remain, show empty state
        loadSessionsList();
    }

    // ========================================
    // EDIT SESSION (INLINE)
    // ========================================

    async function startEditRow(sessionId) {
        // Cancel any existing edit/add without reloading
        cleanupEditState();

        editingRowId = sessionId;

        try {
            const session = await RowingDB.getSession(sessionId);
            if (!session) return;

            const tr = document.querySelector(`tr[data-id="${sessionId}"]`);
            if (!tr) return;

            const dateFormatted = formatDateInput(new Date(session.date));

            tr.classList.add('row-editing');
            tr.innerHTML = `
                <td class="col-date">
                    <input type="text" class="input-date" id="edit-date" value="${dateFormatted}" maxlength="10" placeholder="JJ/MM/AAAA" aria-label="Date">
                </td>
                <td class="col-temps">
                    <input type="number" class="input-temps" id="edit-temps" value="${session.temps || 0}" min="0" max="100" aria-label="Temps">
                </td>
                <td class="col-tp500">
                    <input type="text" class="input-tp500" id="edit-tp500" value="${escapeHtml(session.tp500 || '')}" maxlength="4" placeholder="M:SS" aria-label="Temps moyen /500m">
                </td>
                <td class="col-distance">
                    <input type="number" class="input-distance" id="edit-distance" value="${session.distance || ''}" min="0" max="9999" aria-label="Distance">
                </td>
                <td class="col-cadence">
                    <input type="number" class="input-cadence" id="edit-cadence" value="${session.cadence || 0}" min="0" max="99" aria-label="Cadence">
                </td>
                <td class="col-fcm">
                    <input type="number" class="input-fcm" id="edit-fcm" value="${session.fcm || 0}" min="0" max="999" aria-label="FCM">
                </td>
                <td class="col-fcmax">
                    <input type="number" class="input-fcmax" id="edit-fcmax" value="${session.fcmax || ''}" min="0" max="999" placeholder="" aria-label="FCMax">
                </td>
                <td class="col-actions">
                    <div class="row-actions">
                        <button class="btn-row btn-save-row" id="btn-save-edit" title="Enregistrer" aria-label="Enregistrer">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
                        </button>
                        <button class="btn-row btn-cancel-row" id="btn-cancel-edit" title="Annuler" aria-label="Annuler">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/></svg>
                        </button>
                    </div>
                </td>
            `;

            // Event listeners
            document.getElementById('btn-save-edit').addEventListener('click', () => saveEditSession(sessionId));
            document.getElementById('btn-cancel-edit').addEventListener('click', cancelEdit);

            // Enter key to save
            tr.querySelectorAll('input').forEach(input => {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        saveEditSession(sessionId);
                    }
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelEdit();
                    }
                });
            });

            // Date input: digits only with auto-slashes, select on focus
            setupDateInput(document.getElementById('edit-date'));

            // Tp500 input formatting
            const tp500Input = document.getElementById('edit-tp500');
            tp500Input.addEventListener('input', handleTp500Input);
            tp500Input.addEventListener('focus', () => tp500Input.select());

            // All numeric inputs: select content on focus
            tr.querySelectorAll('input[type="number"]').forEach(input => {
                input.addEventListener('focus', () => input.select());
            });

            // Focus distance
            document.getElementById('edit-distance').focus();

        } catch (error) {
            console.error('Error starting edit:', error);
            showToast('Erreur', 'error');
        }
    }

    async function saveEditSession(sessionId) {
        const data = {
            date: document.getElementById('edit-date').value,
            temps: parseInt(document.getElementById('edit-temps').value) || 0,
            tp500: document.getElementById('edit-tp500').value.trim(),
            distance: parseInt(document.getElementById('edit-distance').value) || 0,
            cadence: parseInt(document.getElementById('edit-cadence').value) || 0,
            fcm: parseInt(document.getElementById('edit-fcm').value) || 0,
            fcmax: parseInt(document.getElementById('edit-fcmax').value) || 0
        };

        // Validate
        const errors = validateSessionData(data);
        if (errors.length > 0) {
            highlightErrors(errors, 'edit');
            showToast(errors[0], 'error');
            return;
        }

        try {
            const session = await RowingDB.getSession(sessionId);
            const parsedDate = parseDateInput(data.date);
            session.date = parsedDate || session.date || new Date().toISOString();
            session.temps = data.temps;
            session.tp500 = data.tp500;
            session.distance = data.distance;
            session.cadence = data.cadence;
            session.fcm = data.fcm;
            session.fcmax = data.fcmax;

            await RowingDB.updateSession(session);
            editingRowId = null;
            showToast('Séance modifiée', 'success');
            await loadSessionsList();
        } catch (error) {
            console.error('Error saving edit:', error);
            showToast('Erreur de mise à jour', 'error');
        }
    }

    /**
     * Clean up edit/add state without reloading the list.
     * Used internally before starting a new add/edit.
     */
    function cleanupEditState() {
        editingRowId = null;
        isAddingNew = false;
        // Remove any existing new row
        const existingNewRow = document.getElementById('row-new');
        if (existingNewRow) {
            existingNewRow.remove();
        }
    }

    /**
     * Cancel the current edit/add and reload the full list.
     */
    async function cancelEdit() {
        cleanupEditState();
        await loadSessionsList();
    }

    // ========================================
    // DELETE SESSION
    // ========================================

    function handleDeleteSession(sessionId) {
        showConfirmModal(
            'Supprimer cette séance',
            'Êtes-vous sûr de vouloir supprimer cette séance ? Cette action est irréversible.',
            async () => {
                try {
                    await RowingDB.deleteSession(sessionId);
                    showToast('Séance supprimée', 'success');
                    await loadSessionsList();
                } catch (error) {
                    console.error('Error deleting session:', error);
                    showToast('Erreur de suppression', 'error');
                }
            }
        );
    }

    // ========================================
    // VALIDATION
    // ========================================

    function validateSessionData(data) {
        const errors = [];

        // Date validation (seul champ vérifié : format valide si renseigné)
        if (data.date) {
            if (!isValidDateFormat(data.date)) {
                errors.push('Date invalide (format JJ/MM/AAAA)');
            } else {
                const parsed = parseDateInput(data.date);
                if (!parsed) {
                    errors.push('Date invalide');
                }
            }
        }

        // Tp500 validation (format M:SS si renseigné)
        if (data.tp500 && !isValidTp500Format(data.tp500)) {
            errors.push('Tp Moy /500m invalide (format M:SS, ex: 2:15)');
        }

        // Plage des valeurs numériques (uniquement si renseignées)
        if (data.distance && (data.distance < 0 || data.distance > 9999)) {
            errors.push('Distance invalide (0-9999 mètres)');
        }

        if (data.temps && (data.temps < 0 || data.temps > 100)) {
            errors.push('Temps invalide (0-100 minutes)');
        }

        if (data.cadence && (data.cadence < 0 || data.cadence > 99)) {
            errors.push('Cadence invalide (0-99)');
        }

        if (data.fcm && (data.fcm < 0 || data.fcm > 999)) {
            errors.push('FCM invalide (0-999)');
        }

        if (data.fcmax && (data.fcmax < 0 || data.fcmax > 999)) {
            errors.push('FCMax invalide (0-999)');
        }

        // FCMax >= FCM (si les deux sont renseignés)
        if (data.fcm > 0 && data.fcmax > 0 && data.fcmax < data.fcm) {
            errors.push('La FCMax doit être supérieure ou égale à la FCM');
        }

        return errors;
    }

    function highlightErrors(errors, prefix) {
        // Clear previous errors
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

        for (const error of errors) {
            if (error.includes('Date')) {
                const el = document.getElementById(`${prefix}-date`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('Tp Moy') || error.includes('tp500')) {
                const el = document.getElementById(`${prefix}-tp500`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('Distance')) {
                const el = document.getElementById(`${prefix}-distance`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('Temps')) {
                const el = document.getElementById(`${prefix}-temps`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('Cadence')) {
                const el = document.getElementById(`${prefix}-cadence`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('FCM') && !error.includes('FCMax')) {
                const el = document.getElementById(`${prefix}-fcm`);
                if (el) el.classList.add('input-error');
            }
            if (error.includes('FCMax')) {
                const el = document.getElementById(`${prefix}-fcmax`);
                if (el) el.classList.add('input-error');
            }
        }
    }

    // ========================================
    // STATISTICS VIEW
    // ========================================

    function fillStatsBlock(prefix, stats) {
        document.getElementById(`${prefix}-total`).textContent = stats.total;
        document.getElementById(`${prefix}-distance`).textContent = formatKm(stats.distanceTotale);
        document.getElementById(`${prefix}-temps`).textContent = formatTotalTime(stats.tempsTotalMin);
        document.getElementById(`${prefix}-dist-moy`).textContent = `${stats.distanceMoyenne} m`;
        document.getElementById(`${prefix}-temps-moy`).textContent = `${stats.tempsMoyen} min`;
        document.getElementById(`${prefix}-tp500`).textContent = stats.tp500Moyenne || '-';
        document.getElementById(`${prefix}-vitesse`).textContent = `${stats.vitesseMoyenne} m/min`;
        document.getElementById(`${prefix}-cadence`).textContent = stats.cadenceMoyenne;
        document.getElementById(`${prefix}-fcm`).textContent = stats.fcmMoyenne;
        document.getElementById(`${prefix}-fcmax`).textContent = stats.fcmaxMoyenne;
    }

    async function updateStatsView() {
        try {
            const allSessions = await RowingDB.getAllSessions();
            const now = new Date();
            const curMonth = now.getMonth();
            const curYear = now.getFullYear();

            // Filter sessions by period
            const monthSessions = allSessions.filter(s => {
                const d = new Date(s.date);
                return d.getMonth() === curMonth && d.getFullYear() === curYear;
            });
            const yearSessions = allSessions.filter(s => {
                const d = new Date(s.date);
                return d.getFullYear() === curYear;
            });

            // Compute stats for each period
            const monthStats = RowingDB.computeStatsForSubset(monthSessions);
            const yearStats = RowingDB.computeStatsForSubset(yearSessions);
            const globalStats = RowingDB.computeStatsForSubset(allSessions);

            // Month/year labels
            const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
            document.getElementById('stats-month-title').textContent = `Vue d'ensemble — ${monthNames[curMonth]} ${curYear}`;
            document.getElementById('stats-year-title').textContent = `Vue d'ensemble — Année ${curYear}`;

            // Fill stats blocks
            fillStatsBlock('sm', monthStats);
            fillStatsBlock('sy', yearStats);
            fillStatsBlock('sg', globalStats);

            // Records (global)
            document.getElementById('stat-best-dist').textContent = `${globalStats.meilleureDistance} m`;
            document.getElementById('stat-best-temps').textContent = `${globalStats.meilleurTemps} min`;

            // Aggregate by date for month charts
            const monthAgg = RowingDB.aggregateByDate(monthSessions).sort((a,b) => new Date(a.date) - new Date(b.date));

            // === PROGRESSION CHARTS ===

            // 1. Distance - Mois : chaque séance du mois
            renderChart('chart-dist-month', monthAgg.map(s => ({
                label: new Date(s.date).getDate() + '/' + (new Date(s.date).getMonth()+1),
                value: s.distance || 0
            })), 'm');

            // 2. Distance - Année : moyenne par mois
            renderChart('chart-dist-year',
                RowingDB.getMonthlyAverages(yearSessions, s => s.distance || 0), 'm');

            // 3. Distance - Global : moyenne par année
            renderChart('chart-dist-global',
                RowingDB.getYearlyAverages(allSessions, s => s.distance || 0), 'm');

            // 4. FCM - Mois : chaque séance du mois
            renderChart('chart-fcm-month', monthAgg.filter(s => s.fcm > 0).map(s => ({
                label: new Date(s.date).getDate() + '/' + (new Date(s.date).getMonth()+1),
                value: s.fcm
            })), 'bpm');

            // 5. FCM - Année : moyenne par mois
            renderChart('chart-fcm-year',
                RowingDB.getMonthlyAverages(yearSessions, s => s.fcm || 0), 'bpm');

            // 6. FCM - Global : moyenne par année
            renderChart('chart-fcm-global',
                RowingDB.getYearlyAverages(allSessions, s => s.fcm || 0), 'bpm');

            // 7. Tp500 - Mois : chaque séance du mois
            renderChart('chart-tp500-month', monthAgg.filter(s => RowingDB.tp500ToSeconds(s.tp500) > 0).map(s => ({
                label: new Date(s.date).getDate() + '/' + (new Date(s.date).getMonth()+1),
                value: RowingDB.tp500ToSeconds(s.tp500)
            })), 'sec', true);

            // 8. Tp500 - Année : moyenne par mois
            renderChart('chart-tp500-year',
                RowingDB.getMonthlyAverages(yearSessions, s => RowingDB.tp500ToSeconds(s.tp500)), 'sec', true);

            // 9. Tp500 - Global : moyenne par année
            renderChart('chart-tp500-global',
                RowingDB.getYearlyAverages(allSessions, s => RowingDB.tp500ToSeconds(s.tp500)), 'sec', true);

        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }

    async function updateSettingsStats() {
        try {
            const allSessions = await RowingDB.getAllSessions();
            const globalStats = RowingDB.computeStatsForSubset(allSessions);
            document.getElementById('settings-stat-total').textContent = globalStats.total;
            document.getElementById('settings-stat-distance').textContent = formatKm(globalStats.distanceTotale);
        } catch (error) {
            console.error('Error updating settings stats:', error);
        }
    }

    // ========================================
    // GENERIC CHART RENDERER (Canvas)
    // ========================================

    /**
     * Render a line chart on a canvas.
     * @param {string} canvasId - The canvas element ID
     * @param {Array<{label:string, value:number}>} data - Data points
     * @param {string} unit - Unit label for Y axis ('m', 'bpm', 'sec')
     * @param {boolean} isTp500 - If true, format Y labels as M:SS
     */
    function renderChart(canvasId, data, unit, isTp500 = false) {
        const canvas = document.getElementById(canvasId);
        const emptyMsg = document.getElementById(canvasId + '-empty');
        if (!canvas) return;

        if (data.length < 2) {
            canvas.style.display = 'none';
            if (emptyMsg) emptyMsg.classList.remove('hidden');
            return;
        }

        canvas.style.display = 'block';
        if (emptyMsg) emptyMsg.classList.add('hidden');

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        const width = rect.width - 32;
        const height = 200;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const values = data.map(d => d.value);
        const labels = data.map(d => d.label);
        const maxVal = Math.max(...values) * 1.1 || 1;

        const padding = { top: 20, right: 20, bottom: 35, left: 55 };
        const plotW = width - padding.left - padding.right;
        const plotH = height - padding.top - padding.bottom;

        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const lineColor = isDark ? '#48cae4' : '#0077b6';
        const fillColor = isDark ? 'rgba(72, 202, 228, 0.15)' : 'rgba(0, 119, 182, 0.1)';
        const gridColor = isDark ? '#30363d' : '#e8eff5';
        const textColor = isDark ? '#8b949e' : '#457b9d';
        const dotColor = isDark ? '#90e0ef' : '#00b4d8';

        // Grid + Y labels
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 4; i++) {
            const y = padding.top + (plotH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();

            const val = maxVal - (maxVal / 4) * i;
            ctx.fillStyle = textColor;
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'right';
            if (isTp500) {
                ctx.fillText(RowingDB.secondsToTp500(Math.round(val)), padding.left - 6, y + 4);
            } else {
                ctx.fillText(Math.round(val) + (unit === 'bpm' ? '' : unit), padding.left - 6, y + 4);
            }
        }

        // Points
        const points = values.map((v, i) => ({
            x: padding.left + (plotW / (values.length - 1)) * i,
            y: padding.top + plotH - (v / maxVal) * plotH
        }));

        // Fill
        ctx.beginPath();
        ctx.moveTo(points[0].x, padding.top + plotH);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(points[points.length - 1].x, padding.top + plotH);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();

        // Line
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Dots
        points.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = dotColor;
            ctx.fill();
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        // X labels
        ctx.fillStyle = textColor;
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        const step = Math.max(1, Math.floor(labels.length / 7));
        labels.forEach((label, i) => {
            if (i % step === 0 || i === labels.length - 1) {
                ctx.fillText(label, points[i].x, height - 8);
            }
        });
    }

    // ========================================
    // EXPORT
    // ========================================

    async function handleExportCSV() {
        try {
            await RowingExporter.exportCSV();
            showToast('Export CSV téléchargé', 'success');
        } catch (error) {
            console.error('Export CSV error:', error);
            showToast('Erreur d\'export', 'error');
        }
    }

    async function handleExportMarkdown() {
        try {
            await RowingExporter.exportMarkdown();
            showToast('Export Markdown téléchargé', 'success');
        } catch (error) {
            console.error('Export MD error:', error);
            showToast('Erreur d\'export', 'error');
        }
    }

    async function handleExportJSON() {
        try {
            const data = await RowingDB.exportAllData();
            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const dateStr = new Date().toISOString().split('T')[0];
            a.href = url;
            a.download = `rowing-log-backup-${dateStr}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Sauvegarde JSON téléchargée', 'success');
        } catch (error) {
            console.error('Export JSON error:', error);
            showToast('Erreur d\'export', 'error');
        }
    }

    // ========================================
    // IMPORT
    // ========================================

    async function handleImportBackup(e) {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();

            let data;
            if (file.name.endsWith('.json')) {
                data = JSON.parse(text);
            } else {
                showToast('Format de fichier non supporté', 'error');
                e.target.value = '';
                return;
            }

            if (!data.sessions || !Array.isArray(data.sessions)) {
                showToast('Fichier de sauvegarde invalide', 'error');
                e.target.value = '';
                return;
            }

            const result = await RowingDB.importSessions(data.sessions);
            showToast(`${result.imported} séance(s) importée(s)`, 'success');
            await loadSessionsList();
        } catch (error) {
            console.error('Import error:', error);
            showToast('Erreur d\'import', 'error');
        }

        e.target.value = '';
    }

    // ========================================
    // CLEAR ALL
    // ========================================

    function handleClearAll() {
        showConfirmModal(
            'Réinitialiser toutes les données',
            'Êtes-vous sûr de vouloir supprimer TOUTES les séances ? Cette action est irréversible. Pensez à exporter vos données avant.',
            async () => {
                try {
                    await RowingDB.clearAll();
                    showToast('Toutes les données ont été supprimées', 'success');
                    await loadSessionsList();
                } catch (error) {
                    console.error('Clear all error:', error);
                    showToast('Erreur lors de la réinitialisation', 'error');
                }
            }
        );
    }

    // ========================================
    // CONFIRM MODAL
    // ========================================

    function showConfirmModal(title, message, callback) {
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-message').textContent = message;
        confirmCallback = callback;
        document.getElementById('modal-confirm').classList.remove('hidden');
    }

    function closeConfirmModal() {
        document.getElementById('modal-confirm').classList.add('hidden');
        confirmCallback = null;
    }

    function executeConfirmAction() {
        if (confirmCallback) {
            confirmCallback();
        }
        closeConfirmModal();
    }

    // ========================================
    // TOAST
    // ========================================

    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // ========================================
    // DATE UTILITIES
    // ========================================

    function formatDateInput(date) {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }

    function formatDateDisplay(isoDate) {
        const d = new Date(isoDate);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }

    function parseDateInput(dateStr) {
        // Parse JJ/MM/AAAA to ISO string
        const parts = dateStr.split('/');
        if (parts.length !== 3) return null;

        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);

        const d = new Date(year, month, day, 12, 0, 0); // noon to avoid timezone issues
        if (isNaN(d.getTime())) return null;
        if (d.getDate() !== day || d.getMonth() !== month || d.getFullYear() !== year) return null;

        return d.toISOString();
    }

    function isValidDateFormat(dateStr) {
        return /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr);
    }

    function handleDateInput(e) {
        // Extract only digits from input
        const digits = e.target.value.replace(/\D/g, '');
        // Rebuild with fixed slashes: JJ/MM/AAAA
        let formatted = '';
        for (let i = 0; i < digits.length && i < 8; i++) {
            if (i === 2 || i === 4) formatted += '/';
            formatted += digits[i];
        }
        e.target.value = formatted;
    }

    /**
     * Setup date input: on focus, select all; handle keydown for navigation
     */
    function setupDateInput(input) {
        input.addEventListener('input', handleDateInput);
        input.addEventListener('focus', () => input.select());
    }

    // ========================================
    // TP500 UTILITIES
    // ========================================

    function handleTp500Input(e) {
        let value = e.target.value.replace(/[^\d:]/g, '');
        // Auto-add colon after first digit (M:SS)
        if (value.length === 1 && !value.includes(':') && /^\d$/.test(value)) {
            // Wait for next char
        } else if (value.length === 2 && !value.includes(':')) {
            value = value[0] + ':' + value[1];
        }
        e.target.value = value;
    }

    function isValidTp500Format(tp500) {
        // Format M:SS where M is 0-9 and SS is 00-59
        if (!tp500) return true; // optional field
        const match = tp500.match(/^(\d):(\d{2})$/);
        if (!match) return false;
        const sec = parseInt(match[2], 10);
        return sec >= 0 && sec <= 59;
    }

    // ========================================
    // FORMAT UTILITIES
    // ========================================

    function formatKm(meters) {
        if (meters === 0) return '0 km';
        const km = (meters / 1000).toFixed(1);
        return `${km} km`;
    }

    function formatTotalTime(minutes) {
        if (minutes === 0) return '0h 0min';
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        if (h === 0) return `${m}min`;
        return `${h}h ${m}min`;
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ========================================
    // INIT ON DOM READY
    // ========================================

    document.addEventListener('DOMContentLoaded', init);

    return {
        showView,
        addNewSessionRow,
        showToast
    };
})();

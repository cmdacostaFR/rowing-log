/**
 * Rowing Log - Export Module
 * Handles CSV and Markdown export
 */

const RowingExporter = (function() {

    /**
     * Format a date for display (JJ/MM/AAAA)
     */
    function formatDate(isoDate) {
        const d = new Date(isoDate);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }

    /**
     * Format distance in km
     */
    function formatKm(meters) {
        if (meters === 0) return '0 km';
        return (meters / 1000).toFixed(1) + ' km';
    }

    /**
     * Format total time
     */
    function formatTotalTime(minutes) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        if (h === 0) return `${m}min`;
        return `${h}h ${m}min`;
    }

    /**
     * Trigger a file download
     */
    function downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Export sessions to CSV format
     */
    async function exportCSV() {
        const sessions = await RowingDB.getAllSessions();

        const header = 'Date,Temps (min),Tp Moy /500m,Distance (m),Cadence (cpm),FCM (bpm),FCMax (bpm)';
        const rows = sessions.map(s => {
            return [
                formatDate(s.date),
                s.temps || 0,
                s.tp500 || '',
                s.distance || 0,
                s.cadence || 0,
                s.fcm || 0,
                s.fcmax || 0
            ].join(',');
        });

        const csv = [header, ...rows].join('\n');
        const dateStr = new Date().toISOString().split('T')[0];
        downloadFile(csv, `rowing-log-export-${dateStr}.csv`, 'text/csv;charset=utf-8;');
    }

    /**
     * Export sessions to Markdown format
     */
    async function exportMarkdown() {
        const stats = await RowingDB.getStats();
        const sessions = stats.sessions;

        let md = `# Rowing Log - Export du ${formatDate(new Date().toISOString())}\n\n`;

        // Statistics section
        md += `## Statistiques globales\n\n`;
        md += `- **Total séances** : ${stats.total}\n`;
        md += `- **Distance totale** : ${formatKm(stats.distanceTotale)}\n`;
        md += `- **Temps total** : ${formatTotalTime(stats.tempsTotalMin)}\n`;
        md += `- **Distance moyenne** : ${stats.distanceMoyenne} m\n`;
        md += `- **Temps moyen** : ${stats.tempsMoyen} min\n`;
        md += `- **Cadence moyenne** : ${stats.cadenceMoyenne} cpm\n`;
        md += `- **FCM moyenne** : ${stats.fcmMoyenne} bpm\n`;
        md += `- **FCMax moyenne** : ${stats.fcmaxMoyenne} bpm\n`;
        md += `- **Tp Moy /500m** : ${stats.tp500Moyenne || '-'}\n`;
        md += `- **Vitesse moyenne** : ${stats.vitesseMoyenne} m/min\n`;
        md += `- **Meilleure distance** : ${stats.meilleureDistance} m\n`;
        md += `- **Plus longue séance** : ${stats.meilleurTemps} min\n\n`;

        // Sessions table
        md += `## Séances d'entraînement\n\n`;
        md += `| Date | Temps (min) | Tp Moy /500m | Distance (m) | Cadence (cpm) | FCM (bpm) | FCMax (bpm) |\n`;
        md += `|------|-------------|--------------|--------------|---------------|-----------|-------------|\n`;

        sessions.forEach(s => {
            md += `| ${formatDate(s.date)} | ${s.temps || 0} | ${s.tp500 || '-'} | ${s.distance || 0} | ${s.cadence || 0} | ${s.fcm || 0} | ${s.fcmax || 0} |\n`;
        });

        md += `\n---\n*Exporté depuis Rowing Log v1.1*\n`;

        const dateStr = new Date().toISOString().split('T')[0];
        downloadFile(md, `rowing-log-export-${dateStr}.md`, 'text/markdown;charset=utf-8;');
    }

    // Public API
    return {
        exportCSV,
        exportMarkdown
    };
})();

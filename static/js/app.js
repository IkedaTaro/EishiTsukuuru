document.addEventListener('DOMContentLoaded', () => {
    // Export functionality
    const exportBtn = document.getElementById('exportBtn');
    exportBtn.addEventListener('click', () => {
        const enText = document.getElementById('enEditor').value;
        if (!enText) {
            alert('English draft is empty!');
            return;
        }
        navigator.clipboard.writeText(enText).then(() => {
            alert('English draft copied to clipboard!');
        }).catch(err => {
            console.error('Could not copy text: ', err);
            alert('Failed to copy. See console for details.');
        });
    });
});

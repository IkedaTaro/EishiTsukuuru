document.addEventListener('DOMContentLoaded', () => {
    const jpEditor = document.getElementById('jpEditor');
    const enEditor = document.getElementById('enEditor');

    // Load from localStorage
    jpEditor.value = localStorage.getItem('eishi_jp_draft') || '';
    enEditor.value = localStorage.getItem('eishi_en_draft') || '';

    // Save to localStorage on input
    jpEditor.addEventListener('input', () => {
        localStorage.setItem('eishi_jp_draft', jpEditor.value);
    });

    enEditor.addEventListener('input', () => {
        localStorage.setItem('eishi_en_draft', enEditor.value);
    });
});

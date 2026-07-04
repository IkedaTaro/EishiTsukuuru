document.addEventListener('DOMContentLoaded', () => {
    
    // --- Datamuse API (Synonyms & Rhymes) ---
    const dictWordInput = document.getElementById('dictWordInput');
    const dictResults = document.getElementById('dictResults');
    const searchSynonymsBtn = document.getElementById('searchSynonymsBtn');
    const searchRhymesBtn = document.getElementById('searchRhymesBtn');

    function fetchDatamuse(queryParam, word) {
        dictResults.innerHTML = '<span class="text-muted">Searching...</span>';
        fetch(`https://api.datamuse.com/words?${queryParam}=${encodeURIComponent(word)}`)
            .then(res => res.json())
            .then(data => {
                dictResults.innerHTML = '';
                if (data.length === 0) {
                    dictResults.innerHTML = '<span class="text-muted">No results found.</span>';
                    return;
                }
                data.slice(0, 30).forEach(item => {
                    const span = document.createElement('span');
                    span.textContent = item.word;
                    // Optional: click to copy
                    span.addEventListener('click', () => {
                        navigator.clipboard.writeText(item.word);
                    });
                    dictResults.appendChild(span);
                });
            })
            .catch(err => {
                dictResults.innerHTML = `<span class="text-danger">Error: ${err.message}</span>`;
            });
    }

    searchSynonymsBtn.addEventListener('click', () => {
        const word = dictWordInput.value.trim();
        if (word) fetchDatamuse('ml', word); // ml = means like
    });

    searchRhymesBtn.addEventListener('click', () => {
        const word = dictWordInput.value.trim();
        if (word) fetchDatamuse('rel_rhy', word); // rel_rhy = perfect rhymes
    });


    // --- Backend NLTK API ---
    const countSyllablesBtn = document.getElementById('countSyllablesBtn');
    const syllableInput = document.getElementById('syllableInput');
    const syllableResult = document.getElementById('syllableResult');

    countSyllablesBtn.addEventListener('click', () => {
        const word = syllableInput.value.trim();
        if(!word) return;
        
        syllableResult.textContent = 'Counting...';
        fetch('/api/count_syllables', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word: word })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                syllableResult.textContent = data.error;
            } else {
                syllableResult.innerHTML = `<strong>${data.word}</strong> has <strong>${data.syllables}</strong> syllables.`;
            }
        })
        .catch(err => {
            syllableResult.textContent = 'Error contacting backend.';
        });
    });

    const checkRhymeBtn = document.getElementById('checkRhymeBtn');
    const rhymeWord1 = document.getElementById('rhymeWord1');
    const rhymeWord2 = document.getElementById('rhymeWord2');
    const rhymeResult = document.getElementById('rhymeResult');

    checkRhymeBtn.addEventListener('click', () => {
        const w1 = rhymeWord1.value.trim();
        const w2 = rhymeWord2.value.trim();
        if(!w1 || !w2) return;

        rhymeResult.textContent = 'Checking...';
        fetch('/api/check_rhyme', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word1: w1, word2: w2 })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                rhymeResult.textContent = data.error;
            } else {
                if (data.is_rhyme) {
                    rhymeResult.innerHTML = `✅ They rhyme! Type: <strong>${data.rhyme_type}</strong>`;
                } else {
                    rhymeResult.innerHTML = `❌ They don't seem to rhyme.`;
                }
            }
        })
        .catch(err => {
            rhymeResult.textContent = 'Error contacting backend.';
        });
    });

    // --- Backend Gemini Paraphrase API ---
    const paraphraseBtn = document.getElementById('paraphraseBtn');
    const paraphraseInput = document.getElementById('paraphraseInput');
    const paraphraseResult = document.getElementById('paraphraseResult');

    paraphraseBtn.addEventListener('click', () => {
        const text = paraphraseInput.value.trim();
        if(!text) return;

        paraphraseResult.textContent = 'Thinking... (Please wait)';
        paraphraseBtn.disabled = true;

        fetch('/api/paraphrase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        })
        .then(res => res.json())
        .then(data => {
            paraphraseBtn.disabled = false;
            if (data.error) {
                paraphraseResult.innerHTML = `<span class="text-danger">${data.error}</span>`;
            } else {
                // Convert newlines to <br> for display
                paraphraseResult.innerHTML = data.paraphrased.replace(/\n/g, '<br>');
            }
        })
        .catch(err => {
            paraphraseBtn.disabled = false;
            paraphraseResult.textContent = 'Error contacting backend.';
        });
    });

});

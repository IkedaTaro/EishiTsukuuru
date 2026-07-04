from flask import Flask, render_template, request, jsonify
import nltk
from nltk.corpus import cmudict
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Initialize NLTK resources
# Downloading cmudict if not present
try:
    nltk.data.find('corpora/cmudict')
except LookupError:
    nltk.download('cmudict')

pronouncing_dict = cmudict.dict()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
else:
    print("WARNING: GEMINI_API_KEY not found in environment.")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/count_syllables', methods=['POST'])
def count_syllables():
    data = request.json
    word = data.get('word', '').lower()
    
    if not word:
        return jsonify({'error': 'Word is required', 'syllables': 0}), 400
        
    if word in pronouncing_dict:
        # Get the first pronunciation and count the digits which represent syllables
        pronunciation = pronouncing_dict[word][0]
        count = len([p for p in pronunciation if p[-1].isdigit()])
        return jsonify({'word': word, 'syllables': count})
    else:
        return jsonify({'error': 'Word not found in dictionary', 'syllables': None}), 404

@app.route('/api/check_rhyme', methods=['POST'])
def check_rhyme():
    data = request.json
    word1 = data.get('word1', '').lower()
    word2 = data.get('word2', '').lower()
    
    if not word1 or not word2:
        return jsonify({'error': 'Two words are required'}), 400
        
    if word1 not in pronouncing_dict or word2 not in pronouncing_dict:
         return jsonify({'error': 'One or both words not found in dictionary', 'rhyme_type': None}), 404
         
    pron1 = pronouncing_dict[word1][0]
    pron2 = pronouncing_dict[word2][0]
    
    # Simple perfect rhyme check: same vowels and following consonants in the final syllable
    # For a more robust slant rhyme, we'll check if the final vowel sounds match (assonance) 
    # or final consonants match (consonance).
    
    def get_vowels(pron):
        return [p for p in pron if p[-1].isdigit()]
        
    def get_final_phonemes(pron):
        # find the last vowel
        for i in reversed(range(len(pron))):
            if pron[i][-1].isdigit():
                return pron[i:]
        return pron
        
    final_phonemes1 = get_final_phonemes(pron1)
    final_phonemes2 = get_final_phonemes(pron2)
    
    vowels1 = get_vowels(final_phonemes1)
    vowels2 = get_vowels(final_phonemes2)
    
    if final_phonemes1 == final_phonemes2 and word1 != word2:
        rhyme_type = 'perfect'
    elif vowels1 == vowels2 and word1 != word2:
         rhyme_type = 'slant (assonance)'
    elif final_phonemes1[-1] == final_phonemes2[-1] and not final_phonemes1[-1][-1].isdigit() and word1 != word2:
        rhyme_type = 'slant (consonance)'
    else:
        rhyme_type = 'none'

    return jsonify({
        'word1': word1,
        'word2': word2,
        'rhyme_type': rhyme_type,
        'is_rhyme': rhyme_type in ['perfect', 'slant (assonance)', 'slant (consonance)']
    })

@app.route('/api/paraphrase', methods=['POST'])
def paraphrase():
    data = request.json
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': 'Text is required'}), 400
        
    if not api_key:
        return jsonify({'error': 'Gemini API is not configured'}), 500
        
    try:
        model = genai.GenerativeModel('gemini-3.5-flash')
        prompt = f"Paraphrase the following literal translation into three more poetic, evocative, and beautiful English expressions suitable for poetry. Provide only the three suggested expressions without explanations. Original: {text}"
        response = model.generate_content(prompt)
        return jsonify({'original': text, 'paraphrased': response.text.strip()})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)

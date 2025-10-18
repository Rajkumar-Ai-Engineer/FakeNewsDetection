from flask import Flask, render_template, request, jsonify, send_file, session
from werkzeug.utils import secure_filename
import os
import tempfile
import base64
import time
from PIL import Image
import pytesseract
from gtts import gTTS
import whisper
from fakenews import My_Agent
from db_config import CredentialsDB

application = Flask(__name__)
application.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024
application.config['UPLOAD_FOLDER'] = 'uploads'
application.config['SECRET_KEY'] = 'your-secret-key-here'

os.makedirs(application.config['UPLOAD_FOLDER'], exist_ok=True)

# Initialize database
db = CredentialsDB()

agent = My_Agent()
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

whisper_model = None

def get_whisper_model():
    global whisper_model
    if whisper_model is None:
        whisper_model = whisper.load_model("base")
    return whisper_model

def create_audio_response(text):
    """Helper function to create audio and return base64 data"""
    tts = gTTS(text=text, lang="en")
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as audio_file:
        audio_path = audio_file.name
    
    tts.save(audio_path)
    
    with open(audio_path, 'rb') as f:
        audio_data = base64.b64encode(f.read()).decode()
    
    try:
        os.unlink(audio_path)
    except:
        pass
    
    return audio_data

@application.route('/')
def index():
    return render_template('enhanced_index.html')

@application.route('/classic')
def classic():
    return render_template('index.html')

@application.route('/auth')
def auth():
    return render_template('auth.html')

@application.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('email', '')
        password = data.get('password', '')
        
        if db.verify_user(email, password):
            session['user'] = email
            return jsonify({'success': True, 'message': 'Login successful'})
        else:
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@application.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        first_name = data.get('firstName', '')
        last_name = data.get('lastName', '')
        email = data.get('email', '')
        password = data.get('password', '')
        
        username = f"{first_name}_{last_name}_{email.split('@')[0]}"
        
        if db.add_user(username, email, password):
            return jsonify({'success': True, 'message': 'Account created successfully'})
        else:
            return jsonify({'success': False, 'message': 'Email already exists'}), 400
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@application.route('/detect_text', methods=['POST'])
def detect_text():
    try:
        data = request.get_json()
        news_text = data.get('text', '')
        
        if not news_text:
            return jsonify({'error': 'No text provided'}), 400
        
        result = agent.Fake_news_Agent(news_text)
        audio_data = create_audio_response(result.content)
        
        return jsonify({
            'result': result.content,
            'audio': audio_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@application.route('/search_news', methods=['POST'])
def search_news():
    try:
        data = request.get_json()
        topic = data.get('topic', '')
        
        if not topic:
            return jsonify({'error': 'No topic provided'}), 400
        
        result = agent.news_generator(topic)
        audio_data = create_audio_response(result.content)
        
        return jsonify({
            'result': result.content,
            'audio': audio_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@application.route('/detect_image', methods=['POST'])
def detect_image():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
        
        filename = secure_filename(file.filename)
        filepath = os.path.join(application.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        text = pytesseract.image_to_string(Image.open(filepath))
        
        if not text.strip():
            os.remove(filepath)
            return jsonify({'error': 'No text found in image'}), 400
        
        result = agent.Fake_news_Agent(text)
        audio_data = create_audio_response(result.content)
        
        os.remove(filepath)
        
        return jsonify({
            'extracted_text': text,
            'result': result.content,
            'audio': audio_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@application.route('/detect_audio', methods=['POST'])
def detect_audio():
    try:
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio provided'}), 400
        
        file = request.files['audio']
        if file.filename == '':
            return jsonify({'error': 'No audio selected'}), 400
        
        filename = secure_filename(file.filename)
        filepath = os.path.join(application.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        model = get_whisper_model()
        transcription = model.transcribe(filepath)
        text = transcription['text']
        
        if not text.strip():
            os.remove(filepath)
            return jsonify({'error': 'No speech found in audio'}), 400
        
        result = agent.Fake_news_Agent(text)
        audio_data = create_audio_response(result.content)
        
        os.remove(filepath)
        
        return jsonify({
            'transcribed_text': text,
            'result': result.content,
            'audio': audio_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@application.route('/live_speech', methods=['POST'])
def live_speech():
    try:
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio provided'}), 400
        
        file = request.files['audio']
        
        filename = f"live_recording_{int(time.time())}.webm"
        filepath = os.path.join(application.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        wav_path = filepath.replace('.webm', '.wav')
        os.system(f'ffmpeg -i "{filepath}" -ar 16000 "{wav_path}" -y')
        
        model = get_whisper_model()
        transcription = model.transcribe(wav_path)
        text = transcription['text']
        
        os.remove(filepath)
        os.remove(wav_path)
        
        if not text.strip():
            return jsonify({'error': 'No speech detected'}), 400
        
        result = agent.Fake_news_Agent(text)
        audio_data = create_audio_response(result.content)
        
        return jsonify({
            'transcribed_text': text,
            'result': result.content,
            'audio': audio_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    application.run(debug=True, host='0.0.0.0', port=5000)
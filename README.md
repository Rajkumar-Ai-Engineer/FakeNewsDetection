# 🛡️ Truth Guard - AI-Powered Fake News Detection System

An advanced AI-powered system for real-time fake news detection with multi-modal analysis capabilities.

## 🌟 Features

- **Real-time Fake News Detection**: Classifies news as FAKE or REAL using AI models
- **Multi-modal Analysis**: Text, Image OCR, Audio transcription, and Live speech detection
- **News Generation**: Fetches latest and relevant news from multiple sources
- **Modern Web Interface**: User-friendly Flask web app with authentication
- **Source Transparency**: Shows verification sources for credibility
- **Audio Feedback**: Text-to-speech results for accessibility

## 🚀 Technology Stack

- **Backend**: Flask, Python
- **AI Models**: OpenAI GPT-4, Groq Llama-70B
- **Search Tools**: Tavily API for comprehensive fact-checking
- **Database**: MySQL with bcrypt password hashing
- **Audio**: Whisper (speech-to-text), gTTS (text-to-speech)
- **OCR**: Tesseract for image text extraction
- **Frontend**: HTML5, CSS3, JavaScript with modern UI design

## 📦 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd FakeNewsDetectionSystem
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**
Create a `.env` file:
```
OPENAI_API_KEY=your_openai_key
GROQ_API_KEY=your_groq_key
Tavily_API_KEY=your_tavily_key
```

4. **Set up MySQL database**
```bash
python setup_database.py
```

5. **Install system dependencies**
- Install Tesseract OCR
- Install FFmpeg for audio processing

## 🎯 Usage

### Web Application
```bash
python app_fixed.py
```
Access at `http://localhost:5000`

### Streamlit Interface
```bash
streamlit run fakenews.py
```

## 🔧 Configuration

- **Database**: Configure MySQL credentials in `db_config.py`
- **API Keys**: Set in `.env` file
- **Tesseract Path**: Update path in code if needed
- **FFmpeg**: Ensure in system PATH

## 📱 Web Interface Features

- **Authentication**: Secure login/signup with MySQL backend
- **Text Analysis**: Direct text input for fake news detection
- **Image Analysis**: Upload images with text for OCR + analysis
- **Audio Analysis**: Upload audio files for transcription + analysis
- **Live Speech**: Real-time speech recognition and analysis
- **News Search**: Generate latest news on any topic

## 🔍 API Endpoints

- `POST /detect_text` - Analyze text for fake news
- `POST /detect_image` - OCR + fake news analysis
- `POST /detect_audio` - Speech-to-text + analysis
- `POST /search_news` - Generate latest news
- `POST /login` - User authentication
- `POST /signup` - User registration

## 🛠️ Development

### Project Structure
```
FakeNewsDetectionSystem/
├── app_fixed.py          # Main Flask application
├── fakenews.py           # AI agents and Streamlit interface
├── db_config.py          # Database configuration
├── setup_database.py     # Database initialization
├── templates/            # HTML templates
├── static/              # CSS, JS, images
├── requirements.txt     # Python dependencies
└── README.md           # This file
```

### Key Components
- **My_Agent Class**: Handles fake news detection and news generation
- **CredentialsDB**: MySQL database operations
- **Multi-threading**: Parallel search execution for speed
- **Source Tracking**: Displays verification sources

## 🔒 Security Features

- Bcrypt password hashing
- Session management
- Input validation and sanitization
- Secure file upload handling
- Environment variable protection

## 📊 Performance

- **Multi-threaded searches** for faster results
- **Cached models** to reduce loading time
- **Optimized database queries**
- **Efficient file handling** with cleanup

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Groq for Llama model access
- Tavily for search capabilities
- Streamlit and Flask communities

## 📞 Support

For issues and questions, please open a GitHub issue or contact the development team.

---

**Truth Guard** - Fighting misinformation with AI-powered fact-checking 🛡️
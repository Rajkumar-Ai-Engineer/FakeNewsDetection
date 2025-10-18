from phi.agent import Agent
from phi.tools.tavily import TavilyTools
from phi.model.openai import OpenAIChat
from phi.model.groq import Groq
from dotenv import load_dotenv
import streamlit as st
from PIL import Image
import pytesseract
import base64
from gtts import gTTS
import tempfile
import os
import whisper

load_dotenv()
os.environ["PATH"] += os.pathsep + r"C:\ffmpeg\bin"

class My_Agent:
    def __init__(self):
        self.fake_agent = Agent(
            name="FakenewsAgent",
            tools=[TavilyTools()],
            model=OpenAIChat(id="gpt-4o"),
            instructions=[
                "You are a fake news detector.",
                "Search and analyze multiple sources.",
                "Respond with 'FAKE' or 'REAL' followed by explanation.",
                "Always include 'SOURCES:' section with URLs used for verification."
            ],
            show_tool_calls=True,
            markdown=True
        )
        
        self.news_agent = Agent(
            name="NewsAgent",
            tools=[TavilyTools()],
            model=Groq(id="deepseek-r1-distill-llama-70b"),
            instructions=[
                "You are a real-time news generator.",
                "Search and compile latest news from multiple sources.",
                "Include source URLs for credibility."
            ],
            show_tool_calls=False,
            markdown=True
        )
    
    def Fake_news_Agent(self, news):
        return self.fake_agent.run(f"Fact-check this news and list all sources used: {news}")
        
    def news_generator(self, news_title):
        return self.news_agent.run(f"Generate latest news about: {news_title}")

# Initialize agent
agent = My_Agent()

# Streamlit configuration
st.set_page_config(page_title="Truth Guard AI", layout="wide")
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

@st.cache_resource
def load_whisper_model():
    return whisper.load_model("base")

def create_tts(text):
    tts = gTTS(text=text, lang="en")
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        tts.save(f.name)
        return f.name

def set_bg(img_path, target="app"):
    try:
        with open(img_path, 'rb') as f:
            encoded = base64.b64encode(f.read()).decode()
        selector = ".stApp" if target == "app" else '[data-testid="stSidebar"]'
        st.markdown(f'<style>{selector}{{background-image:url("data:image/png;base64,{encoded}");background-size:cover;}}</style>', unsafe_allow_html=True)
    except:
        pass

set_bg("images/1.png")
set_bg("images/back.png", "sidebar")

st.sidebar.title("Options")
option = st.sidebar.radio("Select:", ["Fake News Detection", "News Search", "Image Analysis", "Audio Analysis"])

if option == "Fake News Detection":
    st.title("🔍 Fake News Detection")
    text = st.text_area("Enter news text:", height=100)
    if st.button("Analyze") and text:
        with st.spinner("Analyzing..."):
            result = agent.Fake_news_Agent(text)
            audio_file = create_tts(result.content)
        
        # Display result and sources
        content = result.content
        if "SOURCES:" in content:
            main_result, sources = content.split("SOURCES:", 1)
            st.success(main_result.strip())
            st.expander("📚 Sources Used").write(sources.strip())
        else:
            st.success(content)
        st.audio(audio_file)

elif option == "News Search":
    st.title("📰 Latest News Search")
    topic = st.text_input("Enter topic:")
    if st.button("Search") and topic:
        with st.spinner("Searching..."):
            result = agent.news_generator(topic)
            audio_file = create_tts(result.content)
        st.info(result.content)
        st.audio(audio_file)

elif option == "Image Analysis":
    st.title("🖼️ Image Text Analysis")
    uploaded = st.file_uploader("Upload image", type=["png", "jpg", "jpeg"])
    if uploaded:
        st.image(uploaded, width=300)
        if st.button("Analyze Image"):
            with st.spinner("Processing..."):
                text = pytesseract.image_to_string(Image.open(uploaded))
                if text.strip():
                    result = agent.Fake_news_Agent(text)
                    audio_file = create_tts(result.content)
                    st.write(f"**Extracted:** {text}")
                    
                    content = result.content
                    if "SOURCES:" in content:
                        main_result, sources = content.split("SOURCES:", 1)
                        st.success(main_result.strip())
                        st.expander("📚 Sources Used").write(sources.strip())
                    else:
                        st.success(content)
                    st.audio(audio_file)
                else:
                    st.error("No text found in image")

elif option == "Audio Analysis":
    st.title("🎤 Audio Analysis")
    uploaded = st.file_uploader("Upload audio", type=["mp3", "wav"])
    if uploaded:
        st.audio(uploaded)
        if st.button("Analyze Audio"):
            with st.spinner("Transcribing..."):
                with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
                    f.write(uploaded.read())
                    transcription = load_whisper_model().transcribe(f.name)
                    text = transcription['text']
                    os.unlink(f.name)
                
                if text.strip():
                    result = agent.Fake_news_Agent(text)
                    audio_file = create_tts(result.content)
                    st.write(f"**Transcribed:** {text}")
                    
                    content = result.content
                    if "SOURCES:" in content:
                        main_result, sources = content.split("SOURCES:", 1)
                        st.success(main_result.strip())
                        st.expander("📚 Sources Used").write(sources.strip())
                    else:
                        st.success(content)
                    st.audio(audio_file)
                else:
                    st.error("No speech detected")

if st.sidebar.button("🚪 Logout"):
    st.markdown('<meta http-equiv="refresh" content="0;URL=/auth">', unsafe_allow_html=True)
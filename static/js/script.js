document.addEventListener('DOMContentLoaded', function() {
    // Tab functionality
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Hide results when switching tabs
            hideResults();
        });
    });
    
    // Text detection
    document.getElementById('detect-btn').addEventListener('click', async () => {
        const text = document.getElementById('news-text').value.trim();
        if (!text) {
            showError('Please enter some text to analyze.');
            return;
        }
        
        await analyzeText(text, 'detect_text');
    });
    
    // News search
    document.getElementById('search-btn').addEventListener('click', async () => {
        const topic = document.getElementById('news-topic').value.trim();
        if (!topic) {
            showError('Please enter a topic to search.');
            return;
        }
        
        await searchNews(topic);
    });
    
    // Image upload and analysis
    const imageFile = document.getElementById('image-file');
    const imagePreview = document.getElementById('image-preview');
    const analyzeImageBtn = document.getElementById('analyze-image-btn');
    
    imageFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 300px; border-radius: 10px;">`;
                analyzeImageBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        }
    });
    
    analyzeImageBtn.addEventListener('click', async () => {
        const file = imageFile.files[0];
        if (!file) {
            showError('Please select an image file.');
            return;
        }
        
        await analyzeImage(file);
    });
    
    // Audio upload and analysis
    const audioFile = document.getElementById('audio-file');
    const audioPreview = document.getElementById('audio-preview');
    const analyzeAudioBtn = document.getElementById('analyze-audio-btn');
    
    audioFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            audioPreview.innerHTML = `<audio controls src="${url}" style="width: 100%; margin-top: 15px;"></audio>`;
            analyzeAudioBtn.disabled = false;
        }
    });
    
    analyzeAudioBtn.addEventListener('click', async () => {
        const file = audioFile.files[0];
        if (!file) {
            showError('Please select an audio file.');
            return;
        }
        
        await analyzeAudio(file);
    });
    
    // Live speech recording
    let mediaRecorder;
    let audioChunks = [];
    let recognition;
    
    const startRecordingBtn = document.getElementById('start-recording');
    const stopRecordingBtn = document.getElementById('stop-recording');
    const recordingStatus = document.getElementById('recording-status');
    const liveTranscript = document.getElementById('live-transcript');
    const transcriptText = document.getElementById('transcript-text');
    
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        
        let finalTranscript = '';
        
        recognition.onresult = (event) => {
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }
            
            transcriptText.innerHTML = finalTranscript + '<span style="color: #666;">' + interimTranscript + '</span>';
        };
        
        recognition.onend = () => {
            if (finalTranscript.trim()) {
                analyzeLiveSpeech(finalTranscript.trim());
            }
        };
    }
    
    startRecordingBtn.addEventListener('click', async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            
            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };
            
            mediaRecorder.onstop = () => {
                stream.getTracks().forEach(track => track.stop());
            };
            
            mediaRecorder.start();
            
            if (recognition) {
                recognition.start();
                finalTranscript = '';
                transcriptText.innerHTML = '';
                liveTranscript.style.display = 'block';
            }
            
            startRecordingBtn.disabled = true;
            stopRecordingBtn.disabled = false;
            recordingStatus.style.display = 'flex';
            
        } catch (error) {
            showError('Microphone access denied or not available.');
        }
    });
    
    stopRecordingBtn.addEventListener('click', () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
        }
        
        if (recognition) {
            recognition.stop();
        }
        
        startRecordingBtn.disabled = false;
        stopRecordingBtn.disabled = true;
        recordingStatus.style.display = 'none';
    });
});

async function analyzeText(text, endpoint) {
    showLoading();
    
    try {
        const response = await fetch(`/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: text })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showResults(data.result, data.audio);
        } else {
            showError(data.error || 'An error occurred during analysis.');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        hideLoading();
    }
}

async function searchNews(topic) {
    showLoading();
    
    try {
        const response = await fetch('/search_news', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ topic: topic })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showResults(data.result, data.audio);
        } else {
            showError(data.error || 'An error occurred during search.');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        hideLoading();
    }
}

async function analyzeImage(file) {
    showLoading();
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
        const response = await fetch('/detect_image', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showResults(data.result, data.audio, data.extracted_text);
        } else {
            showError(data.error || 'An error occurred during image analysis.');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        hideLoading();
    }
}

async function analyzeAudio(file) {
    showLoading();
    
    const formData = new FormData();
    formData.append('audio', file);
    
    try {
        const response = await fetch('/detect_audio', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showResults(data.result, data.audio, data.transcribed_text);
        } else {
            showError(data.error || 'An error occurred during audio analysis.');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        hideLoading();
    }
}

function showResults(result, audioData, extractedContent = null) {
    const resultsSection = document.getElementById('results');
    const resultText = document.getElementById('result-text');
    const audioPlayer = document.getElementById('audio-player');
    const resultAudio = document.getElementById('result-audio');
    const extractedContentDiv = document.getElementById('extracted-content');
    const extractedTextDiv = document.getElementById('extracted-text');
    
    // Show extracted content if available
    if (extractedContent) {
        extractedTextDiv.textContent = extractedContent;
        extractedContentDiv.style.display = 'block';
    } else {
        extractedContentDiv.style.display = 'none';
    }
    
    // Format and display result
    resultText.innerHTML = formatResult(result);
    
    // Setup audio player
    if (audioData) {
        resultAudio.src = `data:audio/mp3;base64,${audioData}`;
        audioPlayer.style.display = 'block';
    } else {
        audioPlayer.style.display = 'none';
    }
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function formatResult(result) {
    // Add some basic formatting to the result
    const lines = result.split('\n');
    let formatted = '';
    
    lines.forEach(line => {
        line = line.trim();
        if (line) {
            if (line.toUpperCase().includes('FAKE')) {
                formatted += `<div style="color: #d32f2f; font-weight: bold; font-size: 1.2em; margin: 10px 0;">${line}</div>`;
            } else if (line.toUpperCase().includes('REAL')) {
                formatted += `<div style="color: #388e3c; font-weight: bold; font-size: 1.2em; margin: 10px 0;">${line}</div>`;
            } else if (line.startsWith('**') && line.endsWith('**')) {
                formatted += `<h4 style="margin: 15px 0 10px 0;">${line.replace(/\*\*/g, '')}</h4>`;
            } else if (line.startsWith('*')) {
                formatted += `<li style="margin: 5px 0;">${line.substring(1).trim()}</li>`;
            } else {
                formatted += `<p style="margin: 10px 0;">${line}</p>`;
            }
        }
    });
    
    return formatted;
}

function showError(message) {
    const resultsSection = document.getElementById('results');
    const resultText = document.getElementById('result-text');
    const audioPlayer = document.getElementById('audio-player');
    const extractedContentDiv = document.getElementById('extracted-content');
    
    extractedContentDiv.style.display = 'none';
    audioPlayer.style.display = 'none';
    resultText.innerHTML = `<div class="error"><i class="fas fa-exclamation-triangle"></i> ${message}</div>`;
    resultsSection.style.display = 'block';
}

function showLoading() {
    document.getElementById('loading').style.display = 'block';
    hideResults();
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

async function analyzeLiveSpeech(text) {
    showLoading();
    
    try {
        const response = await fetch('/detect_text', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: text })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showResults(data.result, data.audio, text);
        } else {
            showError(data.error || 'An error occurred during analysis.');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        hideLoading();
    }
}

function hideResults() {
    document.getElementById('results').style.display = 'none';
}
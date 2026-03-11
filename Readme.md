<!-- User speaks
↓
Browser microphone capture
↓
Audio chunks (100–200 ms)
↓
WebSocket → Backend server
↓
Backend streams audio → Deepgram STT
↓
Deepgram returns transcript
↓
Backend sends text → AI model
↓
AI generates response
↓
Send text → Deepgram TTS
↓
Audio returned
↓
Frontend avatar plays audio + lip sync

 -->



<!-- ************************************************ -->

<!-- Frontend
   │
   │ WebSocket audio stream
   ▼
Backend
   │
   │ WebSocket
   ▼
Deepgram STT
   │
   ▼
AI model
   │
   ▼
Deepgram TTS
   │
   ▼
Frontend avatar -->

*******************Final One is ******************************************************************



User speaks
     ↓
React captures microphone audio
     ↓
Audio chunks created (20–50 ms)
     ↓
Chunks streamed via WebSocket
     ↓
FastAPI backend receives audio stream
     ↓
Backend streams audio → Deepgram Streaming STT
     ↓
Deepgram returns partial transcripts
     ↓
User stops speaking
     ↓
Silence detection / endpointing (~500–800 ms)
     ↓
Final transcript generated
     ↓
Transcript → AI Model (LLM)
     ↓
AI generates response text
     ↓
Response text → Beyond Presence Avatar API
     ↓
Beyond Presence generates avatar speech + video
     ↓
Avatar video stream → React frontend
     ↓
React renders the avatar speaking
     ↓
Microphone paused while avatar speaks
     ↓
Avatar finishes speaking
     ↓
Microphone re-enabled
     ↓
Conversation loop continues
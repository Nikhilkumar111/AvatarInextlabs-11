// frontend/src/utils/constants.js

export const WEBSOCKET_URL = 'ws://127.0.0.1:8000/ws/audio'; // Replace with your actual backend WS URL
export const AUDIO_CHUNK_SIZE = 1024; // Size of audio chunks in frames
export const WEBSOCKET_SEND_INTERVAL_MS = 100; // How often to send audio chunks (e.g., every 100ms)
export const SAMPLE_RATE = 16000; // Deepgram STT typically expects 16kHz
export const ENCODING = 'linear16'; // Deepgram encoding (raw 16-bit PCM)
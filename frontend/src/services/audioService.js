// frontend/src/services/audioService.js
import { SAMPLE_RATE, AUDIO_CHUNK_SIZE, ENCODING } from '../utils/constants';

// --- Reducer for audio queue (for TTS playback) ---
export const initialAudioProcessorState = {
  audioBufferQueue: [],
  isProcessing: false,
};

export const audioProcessorReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_CHUNK':
      return { ...state, audioBufferQueue: [...state.audioBufferQueue, action.payload] };
    case 'REMOVE_CHUNK':
      return { ...state, audioBufferQueue: state.audioBufferQueue.slice(1) };
    case 'SET_PROCESSING_STATUS':
      return { ...state, isProcessing: action.payload };
    case 'CLEAR_QUEUE':
      return { ...state, audioBufferQueue: [] };
    default:
      return state;
  }
};

// --- Web Audio API Utility Functions ---

// Creates a WAV header for raw audio data
export function createWavHeader(sampleRate, numberOfChannels, bitDepth, dataLength) {
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numberOfChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const wavHeaderLength = 44; // Standard WAV header size

    const header = new ArrayBuffer(wavHeaderLength);
    const view = new DataView(header);

    /* RIFF identifier */
    writeString(view, 0, 'RIFF');
    /* RIFF chunk length */
    view.setUint32(4, dataLength + wavHeaderLength - 8, true);
    /* Format */
    writeString(view, 8, 'WAVE');
    /* Format chunk identifier */
    writeString(view, 12, 'fmt ');
    /* Format chunk length */
    view.setUint32(16, 16, true);
    /* Audio format (1 = PCM) */
    view.setUint16(20, 1, true);
    /* Number of channels */
    view.setUint16(22, numberOfChannels, true);
    /* Sample rate */
    view.setUint32(24, sampleRate, true);
    /* Byte rate */
    view.setUint32(28, byteRate, true);
    /* Block align */
    view.setUint16(32, blockAlign, true);
    /* Bits per sample */
    view.setUint16(34, bitDepth, true);
    /* Data chunk identifier */
    writeString(view, 36, 'data');
    /* Data chunk length */
    view.setUint32(40, dataLength, true);

    return header;
}

function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// Converts a Float32Array (from Web Audio API) to a 16-bit PCM WAV ArrayBuffer
export function float32To16BitPCM(input, sampleRate = SAMPLE_RATE, numChannels = 1) {
    const dataLength = input.length * 2; // 2 bytes per sample for 16-bit
    const header = createWavHeader(sampleRate, numChannels, 16, dataLength);
    const output = new DataView(new ArrayBuffer(header.byteLength + dataLength));

    // Write header
    new Uint8Array(output.buffer).set(new Uint8Array(header));

    // Write audio data
    let offset = header.byteLength;
    for (let i = 0; i < input.length; i++, offset += 2) {
        let s = Math.max(-1, Math.min(1, input[i])); // Clamp to [-1, 1]
        s = s < 0 ? s * 0x8000 : s * 0x7FFF; // Scale to 16-bit integer range
        output.setInt16(offset, s, true); // Write as little-endian
    }
    return output.buffer;
}

// Calculates RMS level for visualization
export function calculateRMS(buffer) {
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i] * buffer[i];
    }
    const rms = Math.sqrt(sum / buffer.length);
    // Convert to a 0-1 range for visualization, perhaps with some scaling
    return Math.min(1, rms * 5); // Adjust multiplier (5) for desired sensitivity
}
// frontend/src/hooks/useMicrophoneStream.js
import { useEffect, useCallback, useContext, useRef } from 'react';
import { AppContext } from '../contexts/AppContext';
import { useWebSocket } from './useWebSocket'; // To get the sendMessage function
import { float32To16BitPCM, calculateRMS } from '../services/audioService';
import { SAMPLE_RATE, AUDIO_CHUNK_SIZE, WEBSOCKET_SEND_INTERVAL_MS } from '../utils/constants';

export const useMicrophoneStream = () => {
  const {
    setIsMicrophoneActive,
    audioContextRef,
    mediaStreamSourceRef,
    scriptProcessorNodeRef,
    mediaStreamRef, // The actual MediaStream from getUserMedia
    setMicAudioLevel,
  } = useContext(AppContext);
  const { sendMessage } = useWebSocket();

  // Ref to hold the interval ID for sending audio
  const sendIntervalRef = useRef(null);
  // Ref to hold the buffer of audio data waiting to be sent
  const audioBufferToSendRef = useRef([]);

  // Function to start microphone streaming
  const startMicrophone = useCallback(async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream; // Store the MediaStream

      // Initialize AudioContext if not already
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
          sampleRate: SAMPLE_RATE,
        });
      }
      const audioContext = audioContextRef.current;

      // Create a MediaStreamSourceNode from the microphone stream
      mediaStreamSourceRef.current = audioContext.createMediaStreamSource(stream);
      const source = mediaStreamSourceRef.current;

      // Create a ScriptProcessorNode to process audio
      // (Deprecated, but widely supported. AudioWorklet is modern alternative)
      // Buffer size: 256, 512, 1024, 2048, 4096, 8192, 16384
      // We'll use 4096 to get enough data while keeping latency reasonable
      scriptProcessorNodeRef.current = audioContext.createScriptProcessor(AUDIO_CHUNK_SIZE * 4, 1, 1);
      const processor = scriptProcessorNodeRef.current;

      processor.onaudioprocess = (event) => {
        const inputBuffer = event.inputBuffer;
        const channelData = inputBuffer.getChannelData(0); // Get audio data from the first channel

        // Calculate RMS for visualization
        setMicAudioLevel(calculateRMS(channelData));

        // Add the channel data to our buffer to be sent
        audioBufferToSendRef.current = [...audioBufferToSendRef.current, ...channelData];
      };

      // Connect nodes: source -> processor -> destination (speakers, to keep it alive)
      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsMicrophoneActive(true);

      // Start interval for sending audio chunks to WebSocket
      sendIntervalRef.current = setInterval(() => {
        if (audioBufferToSendRef.current.length > 0) {
          // Take a fixed amount of audio data from the buffer
          const chunkLength = Math.min(
            audioBufferToSendRef.current.length,
            (SAMPLE_RATE / 1000) * WEBSOCKET_SEND_INTERVAL_MS // e.g., 16 samples per ms * 100ms = 1600 samples
          );
          const chunkToSend = audioBufferToSendRef.current.splice(0, chunkLength);

          if (chunkToSend.length > 0) {
            // Convert Float32Array to 16-bit PCM WAV ArrayBuffer
            const pcmData = float32To16BitPCM(new Float32Array(chunkToSend), SAMPLE_RATE, 1);
            // Send as a binary WebSocket message
            sendMessage(pcmData);
          }
        }
      }, WEBSOCKET_SEND_INTERVAL_MS);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      setIsMicrophoneActive(false);
      alert('Could not access microphone. Please ensure it is connected and permissions are granted.');
    }
  }, [audioContextRef, mediaStreamSourceRef, scriptProcessorNodeRef, mediaStreamRef, setIsMicrophoneActive, sendMessage, setMicAudioLevel]);

  // Function to stop microphone streaming
  const stopMicrophone = useCallback(() => {
    if (sendIntervalRef.current) {
      clearInterval(sendIntervalRef.current);
      sendIntervalRef.current = null;
    }

    if (scriptProcessorNodeRef.current) {
      scriptProcessorNodeRef.current.disconnect();
      scriptProcessorNodeRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
      mediaStreamSourceRef.current.disconnect();
      mediaStreamSourceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    // Do NOT close AudioContext here if useAudioPlayback also uses it
    // if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
    //   audioContextRef.current.close();
    //   audioContextRef.current = null;
    // }

    audioBufferToSendRef.current = []; // Clear any buffered audio
    setMicAudioLevel(0);
    setIsMicrophoneActive(false);
  }, [setIsMicrophoneActive, mediaStreamRef, mediaStreamSourceRef, scriptProcessorNodeRef, setMicAudioLevel]);

  // Expose start/stop functions
  return { startMicrophone, stopMicrophone };
};
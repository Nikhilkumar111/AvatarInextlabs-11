// frontend/src/hooks/useWebSocket.js
import { useEffect, useCallback, useContext } from 'react';
import { AppContext } from '../contexts/AppContext';
import { WEBSOCKET_URL } from '../utils/constants';

export const useWebSocket = () => {
  const {
    wsRef,
    setConnectionStatus,
    setLastUserTranscript,
    setLastAvatarResponse,
    dispatchAudioQueue,
    setIsAvatarSpeaking,
  } = useContext(AppContext);

  const sendMessage = useCallback((message) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
    } else {
      console.warn('WebSocket not connected. Message not sent:', message);
      // Optional: Add logic to queue messages or attempt to reconnect
    }
  }, [wsRef]);

  useEffect(() => {
    if (!wsRef.current) {
      setConnectionStatus('connecting');
      const ws = new WebSocket(WEBSOCKET_URL);

      ws.onopen = () => {
        console.log('WebSocket Connected');
        setConnectionStatus('connected');
        // Initial message to backend, e.g., to indicate start of session
        sendMessage(JSON.stringify({ type: 'start_session' }));
      };

      ws.onmessage = (event) => {
        // Handle different types of messages from the backend
        const message = JSON.parse(event.data);
        if (message.type === 'transcript') {
          // This is the user's speech transcript from STT
          setLastUserTranscript(message.text);
          console.log("User Transcript:", message.text);
          // You might set a 'thinking' state for the avatar here
        } else if (message.type === 'tts_audio_chunk') {
          // Received audio data from Deepgram TTS
          // The backend should send raw audio bytes or base64 encoded strings
          // Assuming `message.data` is a Base64 encoded string of audio
          dispatchAudioQueue({ type: 'ADD_CHUNK', payload: message.data });
          setIsAvatarSpeaking(true); // Indicate avatar is speaking
        } else if (message.type === 'ai_response_text') {
            // This is the full text response from your AI model
            setLastAvatarResponse(message.text);
            console.log("Avatar Response Text:", message.text);
            // Useful for a chat window or debugging
        } else if (message.type === 'tts_complete') {
            // Signal from backend that TTS for this specific response is complete
            // This can be used to transition avatar from 'speaking' to 'idle' after all audio chunks are played
            // The useAudioPlayback hook will also handle this
            console.log("TTS for response complete.");
        }
        // ... handle other message types (e.g., error messages)
      };

      ws.onclose = () => {
        console.log('WebSocket Disconnected');
        setConnectionStatus('disconnected');
        setIsAvatarSpeaking(false);
        // Implement reconnection logic here if desired
        // setTimeout(() => useWebSocket(), 3000); // Simple reconnect attempt
      };

      ws.onerror = (error) => {
        console.error('WebSocket Error:', error);
        setConnectionStatus('error');
        setIsAvatarSpeaking(false);
      };

      wsRef.current = ws;

      return () => {
        if (wsRef.current) {
          wsRef.current.close();
          wsRef.current = null;
        }
      };
    }
  }, [wsRef, setConnectionStatus, setLastUserTranscript, setLastAvatarResponse, dispatchAudioQueue, setIsAvatarSpeaking, sendMessage]);

  return { sendMessage, ws: wsRef.current };
};
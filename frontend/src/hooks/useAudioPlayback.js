// frontend/src/hooks/useAudioPlayback.js
import { useEffect, useContext, useRef, useCallback } from 'react';
import { AppContext } from '../contexts/AppContext';
import { SAMPLE_RATE, ENCODING } from '../utils/constants';
import { calculateRMS } from '../services/audioService';

export const useAudioPlayback = () => {
  const {
    avatarAudioQueue,
    dispatchAudioQueue,
    setIsAvatarSpeaking,
    audioContextRef, // Shared AudioContext
    setTtsAudioLevel,
  } = useContext(AppContext);

  // Ref to keep track of the currently playing source node
  const currentSourceNodeRef = useRef(null);
  const nextPlayTimeRef = useRef(0); // To ensure seamless playback

  const playAudioChunk = useCallback(async (audioData) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: SAMPLE_RATE,
      });
    }
    const audioContext = audioContextRef.current;

    try {
      // Decode Base64 string back to ArrayBuffer
      // Assuming audioData is a base64 string sent from backend
      const byteCharacters = atob(audioData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const arrayBuffer = new Uint8Array(byteNumbers).buffer;

      // Decode audio data
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);

      // Connect a gain node for volume control and visualizer analysis
      const gainNode = audioContext.createGain();
      source.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Create an analyzer node for visualization
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256; // Smaller FFT size for faster level calculation
      gainNode.connect(analyser);

      // For visualization, we'll poll the analyser
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let animationFrameId;

      const updateVisualizer = () => {
          analyser.getByteFrequencyData(dataArray);
          // Calculate average level from frequency data (or RMS from time domain)
          const sum = dataArray.reduce((a, b) => a + b, 0);
          const average = sum / dataArray.length;
          setTtsAudioLevel(average / 255); // Normalize to 0-1
          animationFrameId = requestAnimationFrame(updateVisualizer);
      };

      // Calculate start time for seamless playback
      let startTime = audioContext.currentTime;
      if (nextPlayTimeRef.current > audioContext.currentTime) {
        startTime = nextPlayTimeRef.current;
      }

      source.start(startTime);
      updateVisualizer(); // Start visualization

      nextPlayTimeRef.current = startTime + audioBuffer.duration; // Update next playback time

      currentSourceNodeRef.current = source; // Store reference to current source

      source.onended = () => {
        cancelAnimationFrame(animationFrameId); // Stop visualization
        setTtsAudioLevel(0); // Reset visualizer
        currentSourceNodeRef.current = null;
        // Check if avatar is truly done speaking
        if (avatarAudioQueue.audioBufferQueue.length === 0 && !currentSourceNodeRef.current) {
          setIsAvatarSpeaking(false);
        }
      };

    } catch (error) {
      console.error('Error playing audio chunk:', error);
      setTtsAudioLevel(0);
      setIsAvatarSpeaking(false);
      // Clear queue if decoding fails to avoid blocking
      dispatchAudioQueue({ type: 'REMOVE_CHUNK' });
    }
  }, [audioContextRef, dispatchAudioQueue, setIsAvatarSpeaking, setTtsAudioLevel, avatarAudioQueue.audioBufferQueue.length]);

  useEffect(() => {
    // If there's audio in the queue and avatar is not currently playing, start playing
    if (avatarAudioQueue.audioBufferQueue.length > 0 && !currentSourceNodeRef.current) {
      const nextChunk = avatarAudioQueue.audioBufferQueue[0];
      dispatchAudioQueue({ type: 'REMOVE_CHUNK' }); // Remove from queue immediately
      playAudioChunk(nextChunk);
    }
  }, [avatarAudioQueue.audioBufferQueue, playAudioChunk, dispatchAudioQueue]);
};
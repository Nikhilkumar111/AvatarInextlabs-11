// frontend/src/contexts/AppContext.js

// 1. Import createContext from React
import React, { createContext, useReducer, useRef } from 'react';

// 2. Import other dependencies
import { initialAudioProcessorState, audioProcessorReducer } from '../services/audioService';

// 3. --- CREATE THE CONTEXT HERE ---
// This is the AppContext object that will be imported by other components
export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Global states for real-time interaction
  const [isMicrophoneActive, setIsMicrophoneActive] = React.useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = React.useState(false);
  const [connectionStatus, setConnectionStatus] = React.useState('disconnected'); // 'connected', 'connecting', 'disconnected', 'error'

  const [lastUserTranscript, setLastUserTranscript] = React.useState(''); // Latest STT transcript from user
  const [lastAvatarResponse, setLastAvatarResponse] = React.useState(''); // Latest AI response text from avatar

  // State for visualizer: raw audio level data from mic and TTS
  const [micAudioLevel, setMicAudioLevel] = React.useState(0); // 0-1.0
  const [ttsAudioLevel, setTtsAudioLevel] = React.useState(0); // 0-1.0

  // Use a reducer for the audio buffer queue for incoming TTS audio
  const [avatarAudioQueue, dispatchAudioQueue] = useReducer(audioProcessorReducer, initialAudioProcessorState);

  // Refs to hold mutable instances (like WebSocket) that don't trigger re-renders
  const wsRef = useRef(null); // WebSocket instance
  const audioContextRef = useRef(null); // Web Audio API AudioContext instance
  const mediaStreamSourceRef = useRef(null); // For microphone input node
  const scriptProcessorNodeRef = useRef(null); // For audio processing

  // This ref will hold the actual MediaStream object from getUserMedia
  const mediaStreamRef = useRef(null);

  const value = {
    // States
    isMicrophoneActive, setIsMicrophoneActive,
    isAvatarSpeaking, setIsAvatarSpeaking,
    connectionStatus, setConnectionStatus,
    lastUserTranscript, setLastUserTranscript,
    lastAvatarResponse, setLastAvatarResponse,
    micAudioLevel, setMicAudioLevel,
    ttsAudioLevel, setTtsAudioLevel,

    // Reducer state and dispatcher
    avatarAudioQueue,
    dispatchAudioQueue,

    // Refs
    wsRef,
    audioContextRef,
    mediaStreamSourceRef,
    scriptProcessorNodeRef,
    mediaStreamRef,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
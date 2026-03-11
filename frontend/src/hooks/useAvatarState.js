// frontend/src/hooks/useAvatarState.js
import { useContext, useEffect, useState } from 'react';
import { AppContext } from '../contexts/AppContext';

export const useAvatarState = () => {
  const {
    isMicrophoneActive,
    isAvatarSpeaking,
    connectionStatus,
    micAudioLevel,
    ttsAudioLevel,
  } = useContext(AppContext);

  const [avatarMode, setAvatarMode] = useState('idle'); // 'idle', 'listening', 'speaking', 'thinking', 'error'


  
  useEffect(() => {
    if (connectionStatus === 'error') {
      setAvatarMode('error');
    } else if (isAvatarSpeaking) {
      setAvatarMode('speaking');
    } else if (isMicrophoneActive) {
      // If mic is active and no speech, it could be 'listening' or 'waiting'
      // We can use micAudioLevel to refine this: if mic is active AND user is actually talking
      if (micAudioLevel > 0.05) { // Threshold for actual speech detection
         setAvatarMode('listening');
      } else {
         setAvatarMode('idle'); // Mic active but no speech = waiting for input
      }
    } else {
      setAvatarMode('idle');
    }
  }, [isMicrophoneActive, isAvatarSpeaking, connectionStatus, micAudioLevel, ttsAudioLevel]); // Add ttsAudioLevel if you want it to influence thinking state or similar

  return { avatarMode };
};
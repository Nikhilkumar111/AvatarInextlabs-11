// frontend/src/App.jsx
import React, { useContext, useEffect } from 'react';
// No App.css needed if using Tailwind directly or component-specific CSS-in-JS

import { AppContext } from './contexts/AppContext';
import { useWebSocket } from './hooks/useWebSocket';
import { useMicrophoneStream } from './hooks/useMicrophoneStream';
import { useAudioPlayback } from './hooks/useAudioPlayback';
import { useAvatarState } from './hooks/useAvatarState';

import Header from './components/Layout/Header';
import AvatarDisplay from './components/AvatarDisplay/AvatarDisplay';
import MicButton from './components/Controls/MicButton';
import ConnectionStatus from './components/Controls/ConnectionStatus';
import AudioWaveVisualizer from './components/Visualizers/AudioWaveVisualizer';

function App() {
  // Access global state and actions
  const {
    isMicrophoneActive,
    isAvatarSpeaking,
    connectionStatus,
    lastUserTranscript,
    lastAvatarResponse,
  } = useContext(AppContext);

  // Initialize all hooks
  useWebSocket();          // Manages WebSocket connection
  useMicrophoneStream();   // Handles microphone input and streams to backend
  useAudioPlayback();      // Handles playing audio received from backend
  useAvatarState();        // Manages avatar's visual state based on interaction

  // Basic logging for debugging
  useEffect(() => {
    console.log('App State Update:', {
      isMicrophoneActive,
      isAvatarSpeaking,
      connectionStatus,
      lastUserTranscript,
      lastAvatarResponse,
    });
  }, [isMicrophoneActive, isAvatarSpeaking, connectionStatus, lastUserTranscript, lastAvatarResponse]);

  return (
    <div className="min-h-screen flex flex-col bg-background font-roboto text-text-light">
      <Header /> {/* Your header component */}

      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <AvatarDisplay />
      </main>

      <footer className="flex flex-col items-center p-4 md:p-6 bg-background-darker border-t border-border">
        <div className="flex items-center space-x-5 mb-4">
          <MicButton />
          <ConnectionStatus />
        </div>
        <div className="w-full max-w-md md:max-w-lg lg:max-w-xl h-20"> {/* Max width for visualizer */}
          <AudioWaveVisualizer />
        </div>
        {/* Optional: Display latest transcript/response for debugging or chat */}
        {/*
        <div className="mt-4 max-w-2xl text-center text-text-faded text-sm">
          {lastUserTranscript && <p className="mb-1">You: {lastUserTranscript}</p>}
          {lastAvatarResponse && <p>Avatar: {lastAvatarResponse}</p>}
        </div>
        */}
      </footer>
    </div>
  );
}

export default App;
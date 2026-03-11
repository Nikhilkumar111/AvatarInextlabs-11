// frontend/src/components/Controls/MicButton.jsx
import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { useMicrophoneStream } from '../../hooks/useMicrophoneStream';

// --- IMPORTING IMAGES DIRECTLY FROM src/assets/images ---
// This tells your build tool (Webpack/Vite) to process and bundle these images.
import micIconOff from '../../public/avatar_assets/mic_icon_off.png';
import micIconOn from '../../public/avatar_assets/mic_icon_on.png';

const MicButton = () => {
  const { isMicrophoneActive, connectionStatus } = useContext(AppContext);
  const { startMicrophone, stopMicrophone } = useMicrophoneStream();

  const toggleMicrophone = () => {
    if (connectionStatus !== 'connected') {
      alert('Cannot toggle microphone: Not connected to the server.');
      return;
    }
    if (isMicrophoneActive) {
      stopMicrophone();
    } else {
      startMicrophone();
    }
  };

  const buttonClasses = `
    relative w-20 h-20 rounded-full flex items-center justify-center
    transition-all duration-300 ease-in-out shadow-lg
    // The background color is now handled by the image's design or a transparent background
    // If you want a solid background, you can add it here, e.g., 'bg-gray-700'
    ${connectionStatus !== 'connected' && 'opacity-50 cursor-not-allowed'}
  `;

  return (
    <button
      onClick={toggleMicrophone}
      className={buttonClasses}
      disabled={connectionStatus !== 'connected'}
      aria-label={isMicrophoneActive ? "Stop Microphone" : "Start Microphone"}
    >
      {/* Optional: The ping animation can still be used for an 'active' glow */}
      {isMicrophoneActive && (
        <span className="absolute inset-0 rounded-full animate-ping-slow bg-red-500 opacity-75"></span>
      )}

      {/* Use an <img> tag with the imported image variables */}
      <img
        src={isMicrophoneActive ? micIconOn : micIconOff}
        alt={isMicrophoneActive ? "Microphone On" : "Microphone Off"} // Corrected typo here (was isMicrophraseActive)
        className="w-full h-full object-contain" // Ensures image fits well
      />
    </button>
  );
};

export default MicButton;
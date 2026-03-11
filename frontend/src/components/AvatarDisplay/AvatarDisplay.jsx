// frontend/src/components/AvatarDisplay/AvatarDisplay.jsx
import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { useAvatarState } from '../../hooks/useAvatarState';

// Import your avatar images
// /src/avatar_assets/default_avatar_speaking.png

import idleAvatar from '../../public/avatar_assets/default_avatar_idle.png';
import listeningAvatar from '../../public/avatar_assets/default_avatar_listening.png';
import speakingAvatar from '../../public/avatar_assets/default_avatar_speaking.png';

const AvatarDisplay = () => {
  const { connectionStatus } = useContext(AppContext);
  const { avatarMode } = useAvatarState();

  const isAvatarSpeaking = avatarMode === 'speaking';
  let avatarImageSrc = idleAvatar;
  let avatarAltText = "AI Avatar - Idle";

  switch (avatarMode) {
    case 'listening':
      avatarImageSrc = listeningAvatar;
      avatarAltText = "AI Avatar - Listening";
      break;
    case 'speaking':
      avatarImageSrc = speakingAvatar;
      avatarAltText = "AI Avatar - Speaking";
      break;
    case 'error':
      // You might have a specific error avatar image or overlay
      avatarImageSrc = idleAvatar; // Fallback
      avatarAltText = "AI Avatar - Error";
      break;
    case 'idle':
    default:
      avatarImageSrc = idleAvatar;
      avatarAltText = "AI Avatar - Idle";
      break;
  }

  return (
    <div
      className="relative w-72 h-72 md:w-96 md:h-96 lg:w-[450px] lg:h-[450px]
                 rounded-full overflow-hidden flex items-center justify-center
                 bg-gray-800 shadow-2xl transition-all duration-300 ease-in-out
                 transform hover:scale-105"
    >
      {/* This is a placeholder for a more advanced 3D avatar or Lottie animation */}
      {/* For now, we'll just swap static images */}
      <img
        src={avatarImageSrc}
        alt={avatarAltText}
        className="object-cover w-full h-full"
        // Add dynamic classes or animations if using Lottie/3D
      />

      {/* Optional: Overlay for visual feedback, e.g., pulse when speaking */}
      
      {isAvatarSpeaking && (
        <div className="absolute inset-0 rounded-full animate-pulse-light border-4 border-blue-500 opacity-75"></div>
      )}

      {connectionStatus !== 'connected' && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center text-lg font-semibold text-red-400">
          {connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
        </div>
      )}
    </div>
  );
};

export default AvatarDisplay;
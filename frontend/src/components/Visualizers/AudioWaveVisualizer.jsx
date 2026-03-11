// frontend/src/components/Visualizers/AudioWaveVisualizer.jsx
import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';

const AudioWaveVisualizer = () => {
  const { isMicrophoneActive, isAvatarSpeaking, micAudioLevel, ttsAudioLevel } = useContext(AppContext);

  // Determine which audio level to display
  const currentLevel = isMicrophoneActive ? micAudioLevel : (isAvatarSpeaking ? ttsAudioLevel : 0);

  // Generate an array of bar heights for a simple bar visualizer
  const numBars = 30; // Number of bars in the visualizer
  const barHeights = Array.from({ length: numBars }, (_, i) => {
    // A simple sine wave like effect or random variation based on level
    const offset = Math.sin((i / numBars) * Math.PI) * 0.5 + 0.5; // Smooth curve for variety
    return Math.max(0.1, currentLevel * offset * 0.8 + 0.1); // Ensure min height for visible bars
  });

  const barColor = isMicrophoneActive ? 'bg-green-500' : (isAvatarSpeaking ? 'bg-blue-500' : 'bg-gray-600');

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gray-800 rounded-lg p-2 overflow-hidden">
      <div className="flex justify-around items-end w-full h-full space-x-0.5 md:space-x-1">
        {barHeights.map((height, index) => (
          <div
            key={index}
            className={`w-1 flex-grow rounded-sm transition-all duration-100 ease-out ${barColor}`}
            style={{ height: `${height * 100}%` }}
          />
        ))}
      </div>
      {!(isMicrophoneActive || isAvatarSpeaking) && (
        <div className="absolute inset-0 flex items-center justify-center text-text-faded text-sm">
          No Audio Activity
        </div>
      )}
    </div>
  );
};

export default AudioWaveVisualizer;
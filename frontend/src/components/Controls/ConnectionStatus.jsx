// frontend/src/components/Controls/ConnectionStatus.jsx
import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';

const ConnectionStatus = () => {
  const { connectionStatus } = useContext(AppContext);

  let statusText = '';
  let dotColorClass = '';
  let textColorClass = '';

  switch (connectionStatus) {
    case 'connected':
      statusText = 'Connected';
      dotColorClass = 'bg-green-500';
      textColorClass = 'text-green-400';
      break;
    case 'connecting':
      statusText = 'Connecting...';
      dotColorClass = 'bg-yellow-500 animate-pulse';
      textColorClass = 'text-yellow-400';
      break;
    case 'disconnected':
      statusText = 'Disconnected';
      dotColorClass = 'bg-red-500';
      textColorClass = 'text-red-400';
      break;
    case 'error':
      statusText = 'Error';
      dotColorClass = 'bg-red-700 animate-pulse';
      textColorClass = 'text-red-600';
      break;
    default:
      statusText = 'Unknown';
      dotColorClass = 'bg-gray-500';
      textColorClass = 'text-gray-400';
  }

  return (
    <div className="flex items-center space-x-2 text-sm">
      <span className={`w-3 h-3 rounded-full ${dotColorClass}`}></span>
      <span className={`font-medium ${textColorClass}`}>{statusText}</span>
    </div>
  );
};

export default ConnectionStatus;
// frontend/src/components/Layout/Header.jsx
import React from 'react';
// import Logo from '../../assets/images/logo.png'; // If you have a logo

const Header = () => {
  return (
    <header className="w-full p-4 bg-background-darker flex items-center justify-between shadow-md">
      <div className="flex items-center space-x-2">
        {/*
        <img src={Logo} alt="Logo" className="h-8 w-8" />
        */}
        <h1 className="text-xl font-bold text-blue-400">AI Assistant</h1>
      </div>
      {/* You can add more header elements here, e.g., user profile, settings */}
      <div>
        {/* Placeholder for other header items */}
      </div>
    </header>
  );
};

export default Header;
import React from 'react';
import './Overlay.css';

const Overlay = ({ message, subMessage, onClose, showButton = false, buttonText = '확인' }) => {
  if (!message) return null;

  return (
    <div className="overlay">
      <div className="overlay-content">
        <h2 className="overlay-title">{message}</h2>
        {subMessage && <p className="overlay-subtitle">{subMessage}</p>}
        {showButton && onClose && (
          <button className="overlay-button" onClick={onClose}>
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default Overlay;



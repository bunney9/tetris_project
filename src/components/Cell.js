import React from 'react';
import './Cell.css';

const Cell = React.memo(({ filled, color, isGhost = false }) => {
  const style = {};
  if (isGhost && color) {
    style.borderColor = color;
  } else if (filled && color) {
    style.backgroundColor = color;
  }
  
  return (
    <div
      className={`cell ${filled ? 'filled' : ''} ${isGhost ? 'ghost' : ''}`}
      style={style}
    />
  );
});

Cell.displayName = 'Cell';

export default Cell;


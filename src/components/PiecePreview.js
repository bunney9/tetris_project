import React from 'react';
import Cell from './Cell';
import './PiecePreview.css';

const PiecePreview = React.memo(({ piece, label }) => {
  if (!piece) {
    return (
      <div className="piece-preview">
        {label && <div className="preview-label">{label}</div>}
        <div className="preview-grid empty">
          <div className="empty-message">없음</div>
        </div>
      </div>
    );
  }

  const { shape, color } = piece;
  const gridSize = Math.max(shape.length, shape[0].length);

  return (
    <div className="piece-preview">
      {label && <div className="preview-label">{label}</div>}
      <div className="preview-grid" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
        {Array(gridSize).fill(0).map((_, row) =>
          Array(gridSize).fill(0).map((_, col) => {
            const cellValue = shape[row] && shape[row][col];
            return (
              <Cell
                key={`${row}-${col}`}
                filled={cellValue}
                color={cellValue ? color : null}
              />
            );
          })
        )}
      </div>
    </div>
  );
});

PiecePreview.displayName = 'PiecePreview';

export default PiecePreview;



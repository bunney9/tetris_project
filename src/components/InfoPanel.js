import React from 'react';
import PiecePreview from './PiecePreview';
import './InfoPanel.css';

const InfoPanel = React.memo(({ nextPieces, score, level, lines, time }) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="info-panel">
      <div className="info-section">
        <h3>다음 블록</h3>
        {nextPieces.slice(0, 3).map((piece, index) => (
          <PiecePreview key={index} piece={piece} label={`Next ${index + 1}`} />
        ))}
      </div>

      <div className="info-section stats">
        <h3>통계</h3>
        <div className="stat-item">
          <span className="stat-label">점수</span>
          <span className="stat-value">{score.toLocaleString()}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">레벨</span>
          <span className="stat-value">{level}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">라인</span>
          <span className="stat-value">{lines}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">시간</span>
          <span className="stat-value">{formatTime(time)}</span>
        </div>
      </div>
    </div>
  );
});

InfoPanel.displayName = 'InfoPanel';

export default InfoPanel;



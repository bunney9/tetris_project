import React, { useEffect, useState, useCallback } from 'react';
import { useTetrisGame } from '../hooks/useTetrisGame';
import Board from './Board';
import InfoPanel from './InfoPanel';
import PiecePreview from './PiecePreview';
import Overlay from './Overlay';
import './Game.css';

const Game = () => {
  const game = useTetrisGame();
  const [gameTime, setGameTime] = useState(0);
  const [levelUpMessage, setLevelUpMessage] = useState(null);

  // 게임 시간 추적
  useEffect(() => {
    if (game.gameOver || game.paused) return;

    const interval = setInterval(() => {
      setGameTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [game.gameOver, game.paused]);

  // 레벨업 메시지 표시
  useEffect(() => {
    if (game.levelUp) {
      setLevelUpMessage('LEVEL UP!');
      const timer = setTimeout(() => {
        setLevelUpMessage(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [game.levelUp]);

  // 키보드 입력 처리
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (game.gameOver) {
        if (e.key === 'Enter' || e.key === ' ') {
          game.reset();
          setGameTime(0);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          game.move('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          game.move('right');
          break;
        case 'ArrowDown':
          e.preventDefault();
          game.softDrop();
          break;
        case 'ArrowUp':
        case 'x':
        case 'X':
          e.preventDefault();
          game.rotate('clockwise');
          break;
        case 'z':
        case 'Z':
          e.preventDefault();
          game.rotate('counter-clockwise');
          break;
        case ' ':
          e.preventDefault();
          game.hardDrop();
          break;
        case 'c':
        case 'C':
          if (e.shiftKey) {
            e.preventDefault();
            game.hold();
          }
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          if (game.paused) {
            game.resume();
          } else {
            game.pause();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [game]);

  const handleReset = useCallback(() => {
    game.reset();
    setGameTime(0);
  }, [game]);

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>React Tetris</h1>
        <div className="controls-hint">
          <p>← → 이동 | ↑/X 회전 | ↓ 소프트 드롭 | Space 하드 드롭 | C 홀드 | P 일시정지</p>
        </div>
      </div>

      <div className="game-content">
        <div className="game-left">
          <PiecePreview piece={game.holdPiece} label="Hold" />
        </div>

        <div className="game-center">
          <Board
            board={game.board}
            currentPiece={game.currentPiece}
            currentPosition={game.currentPosition}
            ghostPosition={game.ghostPosition}
          />
        </div>

        <div className="game-right">
          <InfoPanel
            nextPieces={game.nextPieces}
            score={game.score}
            level={game.level}
            lines={game.lines}
            time={gameTime}
          />
        </div>
      </div>

      {game.paused && (
        <Overlay
          message="PAUSED"
          subMessage="P 키를 눌러 재개하세요"
        />
      )}

      {game.gameOver && (
        <Overlay
          message="GAME OVER"
          subMessage={`최종 점수: ${game.score.toLocaleString()}`}
          showButton={true}
          buttonText="다시 시작"
          onClose={handleReset}
        />
      )}

      {levelUpMessage && (
        <Overlay
          message={levelUpMessage}
          subMessage={`레벨 ${game.level}에 도달했습니다!`}
        />
      )}
    </div>
  );
};

export default Game;


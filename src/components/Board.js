import React, { useMemo } from 'react';
import Cell from './Cell';
import { placePiece } from '../utils/gameLogic';
import { VISIBLE_HEIGHT } from '../utils/gameLogic';
import './Board.css';

const Board = React.memo(({ board, currentPiece, currentPosition, ghostPosition }) => {
  const displayBoard = useMemo(() => {
    // 보드의 하단 20행만 표시 (히든 행 제외)
    const visibleBoard = board.slice(2).map(row => [...row]);

    // 현재 블록 표시
    if (currentPiece && currentPosition) {
      const { shape, color } = currentPiece;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col]) {
            const boardY = currentPosition.y - 2 + row; // 히든 행 보정
            const boardX = currentPosition.x + col;
            if (boardY >= 0 && boardY < VISIBLE_HEIGHT && boardX >= 0 && boardX < visibleBoard[0].length) {
              visibleBoard[boardY][boardX] = { color, name: currentPiece.name };
            }
          }
        }
      }
    }

    return visibleBoard;
  }, [board, currentPiece, currentPosition]);

  const ghostBoard = useMemo(() => {
    if (!currentPiece || !ghostPosition) return null;

    const ghost = Array(VISIBLE_HEIGHT).fill(0).map(() => Array(10).fill(0));
    const { shape, color } = currentPiece;
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardY = ghostPosition.y - 2 + row;
          const boardX = ghostPosition.x + col;
          if (boardY >= 0 && boardY < VISIBLE_HEIGHT && boardX >= 0 && boardX < 10) {
            ghost[boardY][boardX] = { color, name: currentPiece.name };
          }
        }
      }
    }

    return ghost;
  }, [currentPiece, ghostPosition]);

  return (
    <div className="board">
      {displayBoard.map((row, rowIndex) => (
        <div key={rowIndex} className="board-row">
          {row.map((cell, colIndex) => {
            // 현재 블록이 있는 위치인지 확인
            const isCurrentPiece = currentPiece && currentPosition && (() => {
              const { shape } = currentPiece;
              for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                  if (shape[r][c]) {
                    const boardY = currentPosition.y - 2 + r;
                    const boardX = currentPosition.x + c;
                    if (boardY === rowIndex && boardX === colIndex) {
                      return true;
                    }
                  }
                }
              }
              return false;
            })();
            
            // 유령 블록 표시 (현재 블록 위치가 아닐 때만)
            const isGhost = !isCurrentPiece && ghostBoard && ghostBoard[rowIndex][colIndex] !== 0;
            const ghostColor = isGhost ? ghostBoard[rowIndex][colIndex].color : null;
            
            return (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                filled={cell !== 0}
                color={cell !== 0 ? cell.color : ghostColor}
                isGhost={isGhost}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
});

Board.displayName = 'Board';

export default Board;


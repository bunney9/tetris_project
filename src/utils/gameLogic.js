// 게임 로직 유틸리티 함수들

import { TETROMINOES } from './tetrominoes';
import { rotatePiece } from './tetrominoes';
import { getWallKickTests } from './srs';
import { detectTSpin } from './tspin';

// 보드 크기: 10x22 (20행 + 2 히든 행)
export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 22;
export const VISIBLE_HEIGHT = 20;

// 초기 보드 생성
export function createBoard() {
  return Array(BOARD_HEIGHT).fill(0).map(() => Array(BOARD_WIDTH).fill(0));
}

// 테트로미노 스폰 위치 계산
export function getSpawnPosition(pieceName) {
  const piece = TETROMINOES[pieceName];
  const shape = piece.shape;
  const startX = Math.floor((BOARD_WIDTH - shape[0].length) / 2);
  const startY = pieceName === 'I' ? 0 : 1; // I-piece는 더 위에서 시작
  
  return { x: startX, y: startY };
}

// 충돌 감지
export function checkCollision(board, piece, position) {
  const { shape } = piece;
  const { x, y } = position;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const newX = x + col;
        const newY = y + row;

        // 보드 경계 체크
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return true;
        }

        // 위쪽 경계는 체크하지 않음 (히든 행)
        if (newY >= 0 && board[newY][newX] !== 0) {
          return true;
        }
      }
    }
  }

  return false;
}

// 블록을 보드에 배치
export function placePiece(board, piece, position) {
  const newBoard = board.map(row => [...row]);
  const { shape, color, name } = piece;
  const { x, y } = position;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const boardY = y + row;
        const boardX = x + col;
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = { color, name };
        }
      }
    }
  }

  return newBoard;
}

// 라인 클리어 체크 및 제거
export function clearLines(board) {
  const newBoard = board.map(row => [...row]);
  const linesToClear = [];

  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    if (newBoard[y].every(cell => cell !== 0)) {
      linesToClear.push(y);
    }
  }

  // 라인 제거
  linesToClear.forEach(lineY => {
    newBoard.splice(lineY, 1);
    newBoard.unshift(Array(BOARD_WIDTH).fill(0));
  });

  return {
    board: newBoard,
    linesCleared: linesToClear.length
  };
}

// 회전 시도 (Wall Kick 포함)
export function tryRotate(board, piece, position, rotation, direction) {
  const newRotation = direction === 'clockwise' 
    ? (rotation + 1) % 4 
    : (rotation + 3) % 4;
  
  const rotatedPiece = rotatePiece(piece, direction);
  
  // 기본 회전 시도
  if (!checkCollision(board, rotatedPiece, position)) {
    return {
      success: true,
      piece: rotatedPiece,
      position,
      rotation: newRotation
    };
  }

  // Wall Kick 테스트
  const tests = getWallKickTests(piece.name, rotation, newRotation);
  for (const [offsetX, offsetY] of tests) {
    const testPosition = {
      x: position.x + offsetX,
      y: position.y + offsetY
    };
    
    if (!checkCollision(board, rotatedPiece, testPosition)) {
      return {
        success: true,
        piece: rotatedPiece,
        position: testPosition,
        rotation: newRotation
      };
    }
  }

  return { success: false };
}

// 하드 드롭 위치 계산
export function calculateHardDrop(board, piece, position) {
  let dropY = position.y;
  
  while (!checkCollision(board, piece, { x: position.x, y: dropY + 1 })) {
    dropY++;
  }
  
  return dropY;
}

// 유령 블록 위치 계산
export function calculateGhostPosition(board, piece, position) {
  let ghostY = position.y;
  
  while (!checkCollision(board, piece, { x: position.x, y: ghostY + 1 })) {
    ghostY++;
  }
  
  return { x: position.x, y: ghostY };
}

// 게임 오버 체크
export function checkGameOver(board, piece, position) {
  return checkCollision(board, piece, position);
}



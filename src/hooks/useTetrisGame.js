// useTetrisGame Custom Hook - 게임 로직 캡슐화

import { useReducer, useCallback, useEffect, useRef } from 'react';
import { TETROMINOES } from '../utils/tetrominoes';
import { BagSystem } from '../utils/tetrominoes';
import { createBoard, getSpawnPosition, checkCollision, placePiece, clearLines, tryRotate, calculateHardDrop, calculateGhostPosition, checkGameOver } from '../utils/gameLogic';
import { detectTSpin } from '../utils/tspin';
import { calculateScore, calculateSoftDropScore, calculateHardDropScore } from '../utils/scoring';

// 게임 상태 초기값
const initialState = {
  board: createBoard(),
  currentPiece: null,
  currentPosition: { x: 0, y: 0 },
  currentRotation: 0,
  nextPieces: [],
  holdPiece: null,
  canHold: true,
  score: 0,
  level: 1,
  lines: 0,
  gameOver: false,
  paused: false,
  lockDelay: 0,
  lockDelayTimer: 0,
  lastAction: null, // 'rotate' | 'move' | null
  isB2B: false,
  lastClearType: null, // 'tetris' | 'tspin' | null
  combo: 0,
  dropTime: 0,
  lastTime: 0,
  levelUp: false
};

// 액션 타입
const ACTION_TYPES = {
  INIT_GAME: 'INIT_GAME',
  TICK: 'TICK',
  MOVE: 'MOVE',
  ROTATE: 'ROTATE',
  SOFT_DROP: 'SOFT_DROP',
  HARD_DROP: 'HARD_DROP',
  HOLD: 'HOLD',
  PAUSE: 'PAUSE',
  RESUME: 'RESUME',
  RESET: 'RESET'
};

// 레벨별 드롭 간격 (밀리초)
function getDropInterval(level) {
  const baseInterval = 1000;
  return Math.max(50, baseInterval - (level - 1) * 50);
}

// 리듀서
function gameReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.INIT_GAME: {
      const bag = new BagSystem();
      const nextPieces = bag.peek(5).map(name => TETROMINOES[name]);
      const firstPiece = TETROMINOES[bag.getNext()];
      const spawnPos = getSpawnPosition(firstPiece.name);

      return {
        ...initialState,
        board: createBoard(),
        currentPiece: firstPiece,
        currentPosition: spawnPos,
        nextPieces,
        bag,
        lastTime: Date.now()
      };
    }

    case ACTION_TYPES.TICK: {
      if (state.gameOver || state.paused || !state.currentPiece) {
        return state;
      }

      const now = Date.now();
      const deltaTime = now - state.lastTime;
      const dropInterval = getDropInterval(state.level);

      // Lock Delay 처리
      if (state.lockDelay > 0) {
        const newLockDelay = state.lockDelay - deltaTime;
        if (newLockDelay <= 0) {
          // 블록 고정
          const newBoard = placePiece(state.board, state.currentPiece, state.currentPosition);
          const { board: clearedBoard, linesCleared } = clearLines(newBoard);
          
          // T-Spin 감지 (마지막 동작이 회전이었을 때만)
          const tSpinInfo = state.lastAction === 'rotate' 
            ? detectTSpin(
                state.board,
                state.currentPiece,
                state.currentPosition,
                state.currentRotation
              )
            : null;

          const isTSpin = tSpinInfo && tSpinInfo.isTSpin;
          const isTetris = linesCleared === 4;
          const currentClearType = isTSpin ? 'tspin' : (isTetris ? 'tetris' : null);
          const newIsB2B = (currentClearType === 'tetris' || currentClearType === 'tspin') && 
                          (state.lastClearType === 'tetris' || state.lastClearType === 'tspin');
          const newCombo = linesCleared > 0 ? state.combo + 1 : 0;

          const scoreIncrease = calculateScore(
            state.level,
            linesCleared,
            isTSpin,
            false,
            newIsB2B,
            newCombo
          );

          const newLevel = Math.floor((state.lines + linesCleared) / 10) + 1;
          const levelUp = newLevel > state.level;

          // 다음 블록 생성
          const nextPieceName = state.bag.getNext();
          const nextPiece = TETROMINOES[nextPieceName];
          const nextPieces = state.bag.peek(5).map(name => TETROMINOES[name]);
          const spawnPos = getSpawnPosition(nextPiece.name);

          // 게임 오버 체크
          const gameOver = checkGameOver(clearedBoard, nextPiece, spawnPos);

          return {
            ...state,
            board: clearedBoard,
            currentPiece: gameOver ? null : nextPiece,
            currentPosition: spawnPos,
            currentRotation: 0,
            nextPieces,
            score: state.score + scoreIncrease,
            level: newLevel,
            lines: state.lines + linesCleared,
            gameOver,
            lockDelay: 0,
            lockDelayTimer: 0,
            canHold: true,
            isB2B: newIsB2B,
            lastClearType: currentClearType,
            combo: linesCleared > 0 ? newCombo : 0,
            lastTime: now,
            levelUp
          };
        }

        return {
          ...state,
          lockDelay: newLockDelay,
          lastTime: now
        };
      }

      // 자동 낙하
      const newDropTime = state.dropTime + deltaTime;
      if (newDropTime >= dropInterval) {
        const newPosition = { ...state.currentPosition, y: state.currentPosition.y + 1 };
        
        if (checkCollision(state.board, state.currentPiece, newPosition)) {
          // 충돌 시 Lock Delay 시작
          return {
            ...state,
            lockDelay: 500, // 500ms
            lockDelayTimer: 0,
            dropTime: 0,
            lastTime: now,
            levelUp: false
          };
        }

        return {
          ...state,
          currentPosition: newPosition,
          dropTime: 0,
          lastTime: now,
          levelUp: false
        };
      }

      return {
        ...state,
        dropTime: newDropTime,
        lastTime: now,
        levelUp: false
      };
    }

    case ACTION_TYPES.MOVE: {
      if (state.gameOver || state.paused || !state.currentPiece) {
        return state;
      }

      const { direction } = action;
      const offsetX = direction === 'left' ? -1 : 1;
      const newPosition = {
        x: state.currentPosition.x + offsetX,
        y: state.currentPosition.y
      };

      if (!checkCollision(state.board, state.currentPiece, newPosition)) {
        return {
          ...state,
          currentPosition: newPosition,
          lockDelay: state.lockDelay > 0 ? 500 : 0, // 이동 시 Lock Delay 리셋
          lastAction: 'move'
        };
      }

      return state;
    }

    case ACTION_TYPES.ROTATE: {
      if (state.gameOver || state.paused || !state.currentPiece) {
        return state;
      }

      const { direction } = action;
      const result = tryRotate(
        state.board,
        state.currentPiece,
        state.currentPosition,
        state.currentRotation,
        direction
      );

      if (result.success) {
        return {
          ...state,
          currentPiece: result.piece,
          currentPosition: result.position,
          currentRotation: result.rotation,
          lockDelay: state.lockDelay > 0 ? 500 : 0,
          lastAction: 'rotate'
        };
      }

      return state;
    }

    case ACTION_TYPES.SOFT_DROP: {
      if (state.gameOver || state.paused || !state.currentPiece) {
        return state;
      }

      const newPosition = { ...state.currentPosition, y: state.currentPosition.y + 1 };
      
      if (!checkCollision(state.board, state.currentPiece, newPosition)) {
        const scoreIncrease = calculateSoftDropScore(1);
        return {
          ...state,
          currentPosition: newPosition,
          score: state.score + scoreIncrease,
          dropTime: 0,
          lastAction: 'move'
        };
      }

      return state;
    }

    case ACTION_TYPES.HARD_DROP: {
      if (state.gameOver || state.paused || !state.currentPiece) {
        return state;
      }

      const dropY = calculateHardDrop(state.board, state.currentPiece, state.currentPosition);
      const distance = dropY - state.currentPosition.y;
      const scoreIncrease = calculateHardDropScore(distance);

      const newPosition = { ...state.currentPosition, y: dropY };
      const newBoard = placePiece(state.board, state.currentPiece, newPosition);
      const { board: clearedBoard, linesCleared } = clearLines(newBoard);

      // 하드 드롭은 회전 후가 아니므로 T-Spin 감지 안 함
      const isTSpin = false;
      const isTetris = linesCleared === 4;
      const currentClearType = isTSpin ? 'tspin' : (isTetris ? 'tetris' : null);
      const newIsB2B = (currentClearType === 'tetris' || currentClearType === 'tspin') && 
                      (state.lastClearType === 'tetris' || state.lastClearType === 'tspin');
      const newCombo = linesCleared > 0 ? state.combo + 1 : 0;

      const lineScore = calculateScore(
        state.level,
        linesCleared,
        isTSpin,
        false,
        newIsB2B,
        newCombo
      );

      const newLevel = Math.floor((state.lines + linesCleared) / 10) + 1;
      const levelUp = newLevel > state.level;

      const nextPieceName = state.bag.getNext();
      const nextPiece = TETROMINOES[nextPieceName];
      const nextPieces = state.bag.peek(5).map(name => TETROMINOES[name]);
      const spawnPos = getSpawnPosition(nextPiece.name);

      const gameOver = checkGameOver(clearedBoard, nextPiece, spawnPos);

      return {
        ...state,
        board: clearedBoard,
        currentPiece: gameOver ? null : nextPiece,
        currentPosition: spawnPos,
        currentRotation: 0,
        nextPieces,
        score: state.score + scoreIncrease + lineScore,
        level: newLevel,
        lines: state.lines + linesCleared,
        gameOver,
        canHold: true,
        isB2B: newIsB2B,
        lastClearType: currentClearType,
        combo: linesCleared > 0 ? newCombo : 0,
        dropTime: 0,
        levelUp
      };
    }

    case ACTION_TYPES.HOLD: {
      if (state.gameOver || state.paused || !state.currentPiece || !state.canHold) {
        return state;
      }

      const newHoldPiece = state.currentPiece;
      let newCurrentPiece;

      if (state.holdPiece) {
        newCurrentPiece = state.holdPiece;
      } else {
        const nextPieceName = state.bag.getNext();
        newCurrentPiece = TETROMINOES[nextPieceName];
        const nextPieces = state.bag.peek(5).map(name => TETROMINOES[name]);
        return {
          ...state,
          currentPiece: newCurrentPiece,
          currentPosition: getSpawnPosition(newCurrentPiece.name),
          currentRotation: 0,
          holdPiece: newHoldPiece,
          nextPieces,
          canHold: false
        };
      }

      const spawnPos = getSpawnPosition(newCurrentPiece.name);
      return {
        ...state,
        currentPiece: newCurrentPiece,
        currentPosition: spawnPos,
        currentRotation: 0,
        holdPiece: newHoldPiece,
        canHold: false
      };
    }

    case ACTION_TYPES.PAUSE:
      return { ...state, paused: true };

    case ACTION_TYPES.RESUME:
      return { ...state, paused: false, lastTime: Date.now() };

    case ACTION_TYPES.RESET:
      return gameReducer(initialState, { type: ACTION_TYPES.INIT_GAME });

    default:
      return state;
  }
}

export function useTetrisGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const animationFrameRef = useRef();

  // 게임 초기화
  useEffect(() => {
    dispatch({ type: ACTION_TYPES.INIT_GAME });
  }, []);

  // 게임 루프
  useEffect(() => {
    function gameLoop() {
      dispatch({ type: ACTION_TYPES.TICK });
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }

    if (!state.gameOver && !state.paused) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [state.gameOver, state.paused]);

  // 액션 디스패치 함수들
  const move = useCallback((direction) => {
    dispatch({ type: ACTION_TYPES.MOVE, direction });
  }, []);

  const rotate = useCallback((direction = 'clockwise') => {
    dispatch({ type: ACTION_TYPES.ROTATE, direction });
  }, []);

  const softDrop = useCallback(() => {
    dispatch({ type: ACTION_TYPES.SOFT_DROP });
  }, []);

  const hardDrop = useCallback(() => {
    dispatch({ type: ACTION_TYPES.HARD_DROP });
  }, []);

  const hold = useCallback(() => {
    dispatch({ type: ACTION_TYPES.HOLD });
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: ACTION_TYPES.PAUSE });
  }, []);

  const resume = useCallback(() => {
    dispatch({ type: ACTION_TYPES.RESUME });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: ACTION_TYPES.RESET });
  }, []);

  // 유령 블록 위치 계산
  const ghostPosition = state.currentPiece
    ? calculateGhostPosition(state.board, state.currentPiece, state.currentPosition)
    : null;

  return {
    ...state,
    ghostPosition,
    move,
    rotate,
    softDrop,
    hardDrop,
    hold,
    pause,
    resume,
    reset
  };
}


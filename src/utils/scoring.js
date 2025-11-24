// 점수 계산 시스템

export function calculateScore(level, linesCleared, isTSpin, isTSpinMini, isB2B, combo) {
  let baseScore = 0;

  if (isTSpin) {
    if (linesCleared === 1) {
      baseScore = level * 800; // T-Spin Single
    } else if (linesCleared === 2) {
      baseScore = level * 1200; // T-Spin Double
    } else if (linesCleared === 3) {
      baseScore = level * 1600; // T-Spin Triple
    }
  } else if (isTSpinMini && linesCleared === 1) {
    baseScore = level * 100; // T-Spin Mini
  } else {
    // 일반 라인 클리어
    switch (linesCleared) {
      case 1:
        baseScore = level * 100; // Single
        break;
      case 2:
        baseScore = level * 300; // Double
        break;
      case 3:
        baseScore = level * 500; // Triple
        break;
      case 4:
        baseScore = level * 800; // Tetris
        break;
      default:
        baseScore = 0;
    }
  }

  // B2B (Back-to-Back) 보너스
  if (isB2B && (linesCleared === 4 || isTSpin)) {
    baseScore = Math.floor(baseScore * 1.5);
  }

  // Combo 보너스
  if (combo > 0) {
    baseScore += combo * 50 * level;
  }

  return baseScore;
}

export function calculateSoftDropScore(distance) {
  return distance * 1;
}

export function calculateHardDropScore(distance) {
  return distance * 2;
}



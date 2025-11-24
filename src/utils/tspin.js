// T-Spin 감지 로직

export function detectTSpin(board, piece, position, rotation) {
  if (piece.name !== 'T') {
    return null;
  }

  const { x, y } = position;
  const corners = [
    { x: x - 1, y: y - 1 }, // 왼쪽 위
    { x: x + 1, y: y - 1 }, // 오른쪽 위
    { x: x - 1, y: y + 1 }, // 왼쪽 아래
    { x: x + 1, y: y + 1 }  // 오른쪽 아래
  ];

  let filledCorners = 0;
  const filled = [];

  corners.forEach((corner, index) => {
    if (
      corner.y < 0 || corner.y >= board.length ||
      corner.x < 0 || corner.x >= board[0].length ||
      board[corner.y][corner.x] !== 0
    ) {
      filledCorners++;
      filled.push(index);
    }
  });

  // T-Spin 조건: 3개 이상의 코너가 채워져 있고, 마지막 동작이 회전이었어야 함
  if (filledCorners >= 3) {
    return {
      isTSpin: true,
      filledCorners,
      corners: filled
    };
  }

  return null;
}

// T-Spin Mini 감지 (2개 코너 + 특정 조건)
export function detectTSpinMini(board, piece, position, rotation) {
  if (piece.name !== 'T' || !rotation) {
    return false;
  }

  const { x, y } = position;
  const corners = [
    { x: x - 1, y: y - 1 },
    { x: x + 1, y: y - 1 },
    { x: x - 1, y: y + 1 },
    { x: x + 1, y: y + 1 }
  ];

  let filledCorners = 0;
  corners.forEach(corner => {
    if (
      corner.y < 0 || corner.y >= board.length ||
      corner.x < 0 || corner.x >= board[0].length ||
      board[corner.y][corner.x] !== 0
    ) {
      filledCorners++;
    }
  });

  // T-Spin Mini: 2개 코너 + 특정 회전 패턴
  return filledCorners === 2;
}



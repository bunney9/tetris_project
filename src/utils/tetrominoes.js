// 테트로미노 정의 및 7-Bag System

export const TETROMINOES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    color: '#00FFFF', // Cyan
    name: 'I'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#FFFF00', // Yellow
    name: 'O'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#800080', // Purple
    name: 'T'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#0000FF', // Blue
    name: 'J'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#FFA500', // Orange
    name: 'L'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    color: '#00FF00', // Green
    name: 'S'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    color: '#FF0000', // Red
    name: 'Z'
  }
};

// 7-Bag System 구현
export class BagSystem {
  constructor() {
    this.bag = [];
    this.refillBag();
  }

  refillBag() {
    const pieces = ['I', 'O', 'T', 'J', 'L', 'S', 'Z'];
    // Fisher-Yates 셔플
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }
    this.bag = pieces;
  }

  getNext() {
    if (this.bag.length === 0) {
      this.refillBag();
    }
    return this.bag.shift();
  }

  peek(count = 1) {
    const result = [];
    let tempBag = [...this.bag];
    
    while (result.length < count) {
      if (tempBag.length === 0) {
        const pieces = ['I', 'O', 'T', 'J', 'L', 'S', 'Z'];
        for (let i = pieces.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
        }
        tempBag = pieces;
      }
      result.push(tempBag.shift());
    }
    
    return result;
  }
}

// 테트로미노 회전 (SRS를 위한 기본 회전)
export function rotatePiece(piece, direction = 'clockwise') {
  const shape = piece.shape;
  const n = shape.length;
  const rotated = Array(n).fill(0).map(() => Array(n).fill(0));

  if (direction === 'clockwise') {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rotated[j][n - 1 - i] = shape[i][j];
      }
    }
  } else {
    // counter-clockwise
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rotated[n - 1 - j][i] = shape[i][j];
      }
    }
  }

  return {
    ...piece,
    shape: rotated
  };
}



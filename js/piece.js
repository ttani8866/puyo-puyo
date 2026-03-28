import { COLS, TOTAL_ROWS, PUYO_COLORS, ORIENTATIONS, SPAWN_COL, SPAWN_ROW, HIDDEN_ROWS } from './constants.js';
import { isEmpty, isInBounds, getNextId } from './board.js';

function randomColor() {
    return PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)];
}

export function createPiece() {
    return {
        pivotRow: SPAWN_ROW,
        pivotCol: SPAWN_COL,
        pivotColor: randomColor(),
        pivotId: getNextId(),
        satColor: randomColor(),
        satId: getNextId(),
        orientation: 0, // 0=up, 1=right, 2=down, 3=left
    };
}

export function getSatellitePos(piece) {
    const [dr, dc] = ORIENTATIONS[piece.orientation];
    return {
        row: piece.pivotRow + dr,
        col: piece.pivotCol + dc,
    };
}

export function getPuyoPositions(piece) {
    const sat = getSatellitePos(piece);
    return [
        { row: piece.pivotRow, col: piece.pivotCol, color: piece.pivotColor, id: piece.pivotId },
        { row: sat.row, col: sat.col, color: piece.satColor, id: piece.satId },
    ];
}

function canPlace(grid, piece, pivotRow, pivotCol, orientation) {
    const [dr, dc] = ORIENTATIONS[orientation];
    const satRow = pivotRow + dr;
    const satCol = pivotCol + dc;
    return isInBounds(pivotRow, pivotCol) && isEmpty(grid, pivotRow, pivotCol) &&
           isInBounds(satRow, satCol) && isEmpty(grid, satRow, satCol);
}

export function moveLeft(piece, grid) {
    if (canPlace(grid, piece, piece.pivotRow, piece.pivotCol - 1, piece.orientation)) {
        piece.pivotCol--;
        return true;
    }
    return false;
}

export function moveRight(piece, grid) {
    if (canPlace(grid, piece, piece.pivotRow, piece.pivotCol + 1, piece.orientation)) {
        piece.pivotCol++;
        return true;
    }
    return false;
}

export function moveDown(piece, grid) {
    if (canPlace(grid, piece, piece.pivotRow + 1, piece.pivotCol, piece.orientation)) {
        piece.pivotRow++;
        return true;
    }
    return false;
}

export function rotateCW(piece, grid) {
    const newOri = (piece.orientation + 1) % 4;
    // Try normal rotation
    if (canPlace(grid, piece, piece.pivotRow, piece.pivotCol, newOri)) {
        piece.orientation = newOri;
        return true;
    }
    // Wall kick: try shifting pivot
    const [dr, dc] = ORIENTATIONS[newOri];
    // Kick opposite to satellite direction
    if (canPlace(grid, piece, piece.pivotRow - dr, piece.pivotCol - dc, newOri)) {
        piece.pivotRow -= dr;
        piece.pivotCol -= dc;
        piece.orientation = newOri;
        return true;
    }
    return false;
}

export function rotateCCW(piece, grid) {
    const newOri = (piece.orientation + 3) % 4;
    if (canPlace(grid, piece, piece.pivotRow, piece.pivotCol, newOri)) {
        piece.orientation = newOri;
        return true;
    }
    const [dr, dc] = ORIENTATIONS[newOri];
    if (canPlace(grid, piece, piece.pivotRow - dr, piece.pivotCol - dc, newOri)) {
        piece.pivotRow -= dr;
        piece.pivotCol -= dc;
        piece.orientation = newOri;
        return true;
    }
    return false;
}

// Get ghost (landing) position
export function getGhostPosition(piece, grid) {
    let testRow = piece.pivotRow;
    while (true) {
        const nextRow = testRow + 1;
        if (canPlace(grid, piece, nextRow, piece.pivotCol, piece.orientation)) {
            testRow = nextRow;
        } else {
            break;
        }
    }
    const [dr, dc] = ORIENTATIONS[piece.orientation];
    return [
        { row: testRow, col: piece.pivotCol, color: piece.pivotColor },
        { row: testRow + dr, col: piece.pivotCol + dc, color: piece.satColor },
    ];
}

export function hardDrop(piece, grid) {
    let dropped = 0;
    while (moveDown(piece, grid)) {
        dropped++;
    }
    return dropped;
}

// Check if piece can move down (for landing detection)
export function canMoveDown(piece, grid) {
    return canPlace(grid, piece, piece.pivotRow + 1, piece.pivotCol, piece.orientation);
}

// Lock piece into grid
export function lockPiece(piece, grid) {
    const positions = getPuyoPositions(piece);
    for (const p of positions) {
        grid[p.row][p.col] = { color: p.color, id: p.id };
    }
    return positions;
}

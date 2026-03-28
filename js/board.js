import { COLS, TOTAL_ROWS, MIN_GROUP_SIZE } from './constants.js';

let nextId = 1;

export function getNextId() {
    return nextId++;
}

export function createBoard() {
    const grid = [];
    for (let r = 0; r < TOTAL_ROWS; r++) {
        grid.push(new Array(COLS).fill(null));
    }
    return grid;
}

export function getCell(grid, row, col) {
    if (row < 0 || row >= TOTAL_ROWS || col < 0 || col >= COLS) return undefined;
    return grid[row][col];
}

export function setCell(grid, row, col, puyo) {
    if (row >= 0 && row < TOTAL_ROWS && col >= 0 && col < COLS) {
        grid[row][col] = puyo;
    }
}

export function isInBounds(row, col) {
    return row >= 0 && row < TOTAL_ROWS && col >= 0 && col < COLS;
}

export function isEmpty(grid, row, col) {
    return isInBounds(row, col) && grid[row][col] === null;
}

// Apply gravity - drop puyos into empty spaces below
// Returns array of { id, color, fromRow, toRow, col }
export function applyGravity(grid) {
    const moves = [];
    for (let col = 0; col < COLS; col++) {
        let writeRow = TOTAL_ROWS - 1;
        for (let readRow = TOTAL_ROWS - 1; readRow >= 0; readRow--) {
            if (grid[readRow][col] !== null) {
                if (readRow !== writeRow) {
                    moves.push({
                        id: grid[readRow][col].id,
                        color: grid[readRow][col].color,
                        fromRow: readRow,
                        toRow: writeRow,
                        col
                    });
                    grid[writeRow][col] = grid[readRow][col];
                    grid[readRow][col] = null;
                }
                writeRow--;
            }
        }
    }
    return moves;
}

// BFS flood-fill to find connected groups of same color
export function findGroups(grid) {
    const visited = new Set();
    const groups = [];

    for (let r = 0; r < TOTAL_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const key = `${r},${c}`;
            if (visited.has(key) || grid[r][c] === null) continue;

            const color = grid[r][c].color;
            const group = [];
            const queue = [{ row: r, col: c }];
            visited.add(key);

            while (queue.length > 0) {
                const { row, col } = queue.shift();
                group.push({ row, col, color, id: grid[row][col].id });

                const neighbors = [
                    { row: row - 1, col },
                    { row: row + 1, col },
                    { row, col: col - 1 },
                    { row, col: col + 1 },
                ];

                for (const n of neighbors) {
                    const nKey = `${n.row},${n.col}`;
                    if (!visited.has(nKey) && isInBounds(n.row, n.col) &&
                        grid[n.row]?.[n.col]?.color === color) {
                        visited.add(nKey);
                        queue.push(n);
                    }
                }
            }

            if (group.length >= MIN_GROUP_SIZE) {
                groups.push(group);
            }
        }
    }
    return groups;
}

// Clear groups from grid, returns { cleared, colorSet }
export function clearGroups(grid, groups) {
    const colorSet = new Set();
    let cleared = 0;
    for (const group of groups) {
        for (const { row, col, color } of group) {
            if (grid[row][col] !== null) {
                grid[row][col] = null;
                cleared++;
                colorSet.add(color);
            }
        }
    }
    return { cleared, colorSet: colorSet.size };
}

// Check if spawn position is blocked
export function isSpawnBlocked(grid, row, col) {
    return grid[row]?.[col] !== null;
}

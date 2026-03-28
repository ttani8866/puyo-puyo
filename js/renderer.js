import { COLS, ROWS, TOTAL_ROWS, HIDDEN_ROWS } from './constants.js';

const CELL_SIZE_RATIO = 1; // cells are square

export function initBoard(boardEl) {
    boardEl.innerHTML = '';
    boardEl.style.setProperty('--cols', COLS);
    boardEl.style.setProperty('--rows', ROWS);
}

function puyoKey(id) {
    return `puyo-${id}`;
}

// Render the static board puyos
export function renderBoard(grid, boardEl) {
    const existingEls = new Map();
    boardEl.querySelectorAll('.puyo:not(.active):not(.ghost)').forEach(el => {
        existingEls.set(el.dataset.id, el);
    });

    const activeIds = new Set();

    for (let r = HIDDEN_ROWS; r < TOTAL_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = grid[r][c];
            if (cell) {
                const id = String(cell.id);
                activeIds.add(id);
                let el = existingEls.get(id);
                if (!el) {
                    el = document.createElement('div');
                    el.className = `puyo puyo-${cell.color}`;
                    el.dataset.id = id;
                    boardEl.appendChild(el);
                }
                const displayRow = r - HIDDEN_ROWS;
                el.style.setProperty('--row', displayRow);
                el.style.setProperty('--col', c);
                el.className = `puyo puyo-${cell.color}`;
            }
        }
    }

    // Remove puyos no longer on board
    existingEls.forEach((el, id) => {
        if (!activeIds.has(id)) {
            el.remove();
        }
    });
}

// Render the active piece
export function renderPiece(positions, boardEl) {
    // Remove old active puyos
    boardEl.querySelectorAll('.puyo.active').forEach(el => el.remove());

    if (!positions) return;

    for (const p of positions) {
        const displayRow = p.row - HIDDEN_ROWS;
        if (displayRow < 0) continue;
        const el = document.createElement('div');
        el.className = `puyo puyo-${p.color} active`;
        el.style.setProperty('--row', displayRow);
        el.style.setProperty('--col', p.col);
        boardEl.appendChild(el);
    }
}

// Render ghost piece
export function renderGhost(positions, boardEl) {
    boardEl.querySelectorAll('.puyo.ghost').forEach(el => el.remove());

    if (!positions) return;

    for (const p of positions) {
        const displayRow = p.row - HIDDEN_ROWS;
        if (displayRow < 0) continue;
        const el = document.createElement('div');
        el.className = `puyo puyo-${p.color} ghost`;
        el.style.setProperty('--row', displayRow);
        el.style.setProperty('--col', p.col);
        boardEl.appendChild(el);
    }
}

// Render next piece preview
export function renderNextPiece(piece, previewEl) {
    previewEl.innerHTML = '';
    if (!piece) return;

    const p1 = document.createElement('div');
    p1.className = `puyo puyo-${piece.satColor} preview`;
    p1.style.setProperty('--row', 0);
    p1.style.setProperty('--col', 0);
    previewEl.appendChild(p1);

    const p2 = document.createElement('div');
    p2.className = `puyo puyo-${piece.pivotColor} preview`;
    p2.style.setProperty('--row', 1);
    p2.style.setProperty('--col', 0);
    previewEl.appendChild(p2);
}

// Animate popping groups - returns a promise
export function animatePop(groups, boardEl) {
    return new Promise(resolve => {
        const ids = new Set();
        for (const group of groups) {
            for (const p of group) {
                ids.add(String(p.id));
            }
        }

        let remaining = 0;
        boardEl.querySelectorAll('.puyo').forEach(el => {
            if (ids.has(el.dataset.id)) {
                el.classList.add('popping');
                remaining++;
                el.addEventListener('animationend', function handler() {
                    el.removeEventListener('animationend', handler);
                    el.remove();
                    remaining--;
                    if (remaining === 0) resolve();
                });
            }
        });

        if (remaining === 0) resolve();
    });
}

// Show chain label
export function showChainLabel(chainCount, groups, boardEl) {
    if (chainCount <= 1) return;

    // Find center of cleared groups
    let totalRow = 0, totalCol = 0, count = 0;
    for (const group of groups) {
        for (const p of group) {
            totalRow += p.row - HIDDEN_ROWS;
            totalCol += p.col;
            count++;
        }
    }

    const label = document.createElement('div');
    label.className = 'chain-label';
    label.textContent = `${chainCount} Chain!`;
    label.style.setProperty('--row', totalRow / count);
    label.style.setProperty('--col', totalCol / count);
    boardEl.appendChild(label);

    label.addEventListener('animationend', () => label.remove());
}

// Spawn particles at positions
export function spawnParticles(groups, particlesEl) {
    for (const group of groups) {
        for (const p of group) {
            const displayRow = p.row - HIDDEN_ROWS;
            for (let i = 0; i < 6; i++) {
                const particle = document.createElement('div');
                particle.className = `particle particle-${p.color}`;
                const vx = (Math.random() - 0.5) * 160;
                const vy = -Math.random() * 120 - 30;
                const duration = 300 + Math.random() * 400;
                particle.style.setProperty('--start-x', `calc(var(--cell-size) * ${p.col} + var(--cell-size) / 2)`);
                particle.style.setProperty('--start-y', `calc(var(--cell-size) * ${displayRow} + var(--cell-size) / 2)`);
                particle.style.setProperty('--vx', `${vx}px`);
                particle.style.setProperty('--vy', `${vy}px`);
                particle.style.animationDuration = `${duration}ms`;
                particlesEl.appendChild(particle);
                particle.addEventListener('animationend', () => particle.remove());
            }
        }
    }
}

// Update score display with animation
export function updateScore(score, el) {
    const current = parseInt(el.textContent) || 0;
    if (score === current) return;

    const diff = score - current;
    const steps = 20;
    const stepSize = Math.ceil(diff / steps);
    let value = current;
    let step = 0;

    function tick() {
        step++;
        value = step >= steps ? score : value + stepSize;
        el.textContent = value.toLocaleString();
        if (step < steps) {
            requestAnimationFrame(tick);
        }
    }
    requestAnimationFrame(tick);
}

export function updateLevel(level, el) {
    el.textContent = level;
}

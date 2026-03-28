import {
    INITIAL_DROP_INTERVAL, MIN_DROP_INTERVAL, LOCK_DELAY,
    GRAVITY_ANIM_DURATION, POP_ANIM_DURATION, HIDDEN_ROWS,
    CLEARS_PER_LEVEL, DROP_SPEED_DECREASE, SPAWN_COL, SPAWN_ROW
} from './constants.js';
import { createBoard, applyGravity, findGroups, clearGroups, isSpawnBlocked } from './board.js';
import {
    createPiece, getPuyoPositions, getGhostPosition, hardDrop,
    moveLeft, moveRight, moveDown, rotateCW, rotateCCW,
    canMoveDown, lockPiece
} from './piece.js';
import { resolveStep, calculateScore } from './chain.js';
import {
    initBoard, renderBoard, renderPiece, renderGhost,
    renderNextPiece, animatePop, showChainLabel,
    spawnParticles, updateScore, updateLevel
} from './renderer.js';
import { setupInput } from './input.js';

const State = {
    IDLE: 'idle',
    SPAWN: 'spawn',
    CONTROL: 'control',
    LOCK: 'lock',
    RESOLVE: 'resolve',
    GAME_OVER: 'gameOver',
    PAUSED: 'paused',
};

export class Game {
    constructor(elements) {
        this.els = elements;
        this.state = State.IDLE;
        this.grid = null;
        this.piece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.totalClears = 0;
        this.dropTimer = 0;
        this.lockTimer = 0;
        this.lastTime = 0;
        this.animationId = null;
        this.cleanupInput = null;
        this.previousState = null;
    }

    get dropInterval() {
        return Math.max(MIN_DROP_INTERVAL, INITIAL_DROP_INTERVAL - (this.level - 1) * DROP_SPEED_DECREASE);
    }

    start() {
        if (this.cleanupInput) this.cleanupInput();
        if (this.animationId) cancelAnimationFrame(this.animationId);

        this.grid = createBoard();
        this.score = 0;
        this.level = 1;
        this.totalClears = 0;
        this.piece = null;
        this.nextPiece = createPiece();

        initBoard(this.els.board);
        updateScore(0, this.els.score);
        updateLevel(1, this.els.level);
        this.els.chainDisplay.textContent = '';

        this.cleanupInput = setupInput((action) => this.handleInput(action));

        this.hideOverlay();
        this.state = State.SPAWN;
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    loop(timestamp) {
        const dt = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        this.animationId = requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        switch (this.state) {
            case State.SPAWN:
                this.spawnPiece();
                break;

            case State.CONTROL:
                this.dropTimer += dt;
                if (this.dropTimer >= this.dropInterval) {
                    this.dropTimer = 0;
                    if (!moveDown(this.piece, this.grid)) {
                        this.state = State.LOCK;
                        this.lockTimer = 0;
                    }
                }
                break;

            case State.LOCK:
                this.lockTimer += dt;
                if (this.lockTimer >= LOCK_DELAY) {
                    this.doLock();
                }
                break;

            case State.RESOLVE:
            case State.GAME_OVER:
            case State.PAUSED:
            case State.IDLE:
                break;
        }
    }

    spawnPiece() {
        this.piece = this.nextPiece;
        this.nextPiece = createPiece();

        // Check game over - only check cells that are within the grid
        const positions = getPuyoPositions(this.piece);
        for (const p of positions) {
            if (p.row >= 0 && p.row < this.grid.length &&
                p.col >= 0 && p.col < this.grid[0].length &&
                this.grid[p.row][p.col] !== null) {
                this.gameOver();
                return;
            }
        }

        renderNextPiece(this.nextPiece, this.els.nextPiece);
        this.state = State.CONTROL;
        this.dropTimer = 0;
    }

    doLock() {
        lockPiece(this.piece, this.grid);
        this.piece = null;
        renderPiece(null, this.els.board);
        renderGhost(null, this.els.board);
        this.state = State.RESOLVE;
        this.resolveChains();
    }

    async resolveChains() {
        let chainCount = 0;

        while (true) {
            // Apply gravity
            const gravityMoves = applyGravity(this.grid);
            renderBoard(this.grid, this.els.board);

            if (gravityMoves.length > 0) {
                await this.wait(GRAVITY_ANIM_DURATION);
            }

            // Find groups
            const groups = findGroups(this.grid);
            if (groups.length === 0) break;

            chainCount++;
            const score = calculateScore(groups, chainCount);
            this.score += score;
            this.totalClears += groups.reduce((sum, g) => sum + g.length, 0);

            // Show chain and update score
            if (chainCount > 0) {
                showChainLabel(chainCount, groups, this.els.board);
                this.els.chainDisplay.textContent = chainCount > 1 ? `${chainCount} Chain!` : '';
            }
            updateScore(this.score, this.els.score);

            // Level up
            const newLevel = Math.floor(this.totalClears / CLEARS_PER_LEVEL) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                updateLevel(this.level, this.els.level);
            }

            // Animate pop
            spawnParticles(groups, this.els.particles);
            clearGroups(this.grid, groups);
            await animatePop(groups, this.els.board);
            await this.wait(100);

            renderBoard(this.grid, this.els.board);
        }

        if (this.state === State.RESOLVE) {
            this.state = State.SPAWN;
        }
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    handleInput(action) {
        if (action === 'pause') {
            if (this.state === State.PAUSED) {
                this.state = this.previousState || State.CONTROL;
                this.hideOverlay();
            } else if (this.state === State.CONTROL || this.state === State.LOCK) {
                this.previousState = this.state;
                this.state = State.PAUSED;
                this.showOverlay('Paused', 'Press ESC to resume');
            }
            return;
        }

        if (this.state !== State.CONTROL && this.state !== State.LOCK) return;

        let moved = false;
        switch (action) {
            case 'left':
                moved = moveLeft(this.piece, this.grid);
                break;
            case 'right':
                moved = moveRight(this.piece, this.grid);
                break;
            case 'down':
                moved = moveDown(this.piece, this.grid);
                if (moved) this.dropTimer = 0;
                break;
            case 'rotateCW':
                moved = rotateCW(this.piece, this.grid);
                break;
            case 'rotateCCW':
                moved = rotateCCW(this.piece, this.grid);
                break;
            case 'hardDrop':
                hardDrop(this.piece, this.grid);
                this.doLock();
                return;
        }

        // Reset lock timer on successful move
        if (moved && this.state === State.LOCK) {
            if (canMoveDown(this.piece, this.grid)) {
                this.state = State.CONTROL;
                this.dropTimer = 0;
            } else {
                this.lockTimer = 0;
            }
        }
    }

    render() {
        if (this.state === State.PAUSED || this.state === State.IDLE || this.state === State.GAME_OVER) return;

        if (this.piece) {
            renderPiece(getPuyoPositions(this.piece), this.els.board);
            renderGhost(getGhostPosition(this.piece, this.grid), this.els.board);
        }
    }

    gameOver() {
        this.state = State.GAME_OVER;
        this.piece = null;
        renderPiece(null, this.els.board);
        renderGhost(null, this.els.board);
        this.showOverlay('Game Over', `Score: ${this.score.toLocaleString()}`);
    }

    showOverlay(title, subtitle) {
        this.els.overlay.classList.add('visible');
        this.els.overlayTitle.textContent = title;
        this.els.overlaySubtitle.textContent = subtitle || '';
        this.els.overlayBtn.textContent = this.state === State.PAUSED ? 'Resume' : 'Play';
    }

    hideOverlay() {
        this.els.overlay.classList.remove('visible');
    }
}

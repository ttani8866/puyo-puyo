import { Game } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
    const elements = {
        board: document.getElementById('board'),
        nextPiece: document.getElementById('next-piece'),
        score: document.getElementById('score-value'),
        level: document.getElementById('level-value'),
        chainDisplay: document.getElementById('chain-display'),
        particles: document.getElementById('particles'),
        overlay: document.getElementById('overlay'),
        overlayTitle: document.getElementById('overlay-title'),
        overlaySubtitle: document.getElementById('overlay-subtitle'),
        overlayBtn: document.getElementById('overlay-btn'),
    };

    const game = new Game(elements);

    elements.overlayBtn.addEventListener('click', () => {
        if (game.state === 'paused') {
            game.state = 'control';
            game.hideOverlay();
        } else {
            game.start();
        }
    });

    // Show initial overlay
    game.showOverlay('Puyo Puyo', 'Press Play to start');
});

import { DAS_DELAY, ARR_DELAY } from './constants.js';

export function setupInput(callback) {
    const held = {};
    const dasTimers = {};
    const arrTimers = {};

    function startAction(action) {
        if (!held[action]) {
            held[action] = true;
            callback(action);

            if (action === 'left' || action === 'right' || action === 'down') {
                dasTimers[action] = setTimeout(() => {
                    arrTimers[action] = setInterval(() => {
                        callback(action);
                    }, ARR_DELAY);
                }, DAS_DELAY);
            }
        }
    }

    function stopAction(action) {
        held[action] = false;
        clearTimeout(dasTimers[action]);
        clearInterval(arrTimers[action]);
    }

    const keyMap = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowDown: 'down',
        ArrowUp: 'rotateCW',
        x: 'rotateCW',
        X: 'rotateCW',
        z: 'rotateCCW',
        Z: 'rotateCCW',
        ' ': 'hardDrop',
        Escape: 'pause',
    };

    function onKeyDown(e) {
        const action = keyMap[e.key];
        if (action) {
            e.preventDefault();
            startAction(action);
        }
    }

    function onKeyUp(e) {
        const action = keyMap[e.key];
        if (action) {
            stopAction(action);
        }
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Touch controls
    const touchZones = document.querySelectorAll('.touch-btn');
    touchZones.forEach(zone => {
        const action = zone.dataset.action;
        if (!action) return;

        zone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            callback(action);
        }, { passive: false });
    });

    return function cleanup() {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
        Object.values(dasTimers).forEach(clearTimeout);
        Object.values(arrTimers).forEach(clearInterval);
    };
}

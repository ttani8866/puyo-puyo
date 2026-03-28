import { CHAIN_POWER, COLOR_BONUS, GROUP_BONUS } from './constants.js';
import { applyGravity, findGroups, clearGroups } from './board.js';

export function calculateScore(groups, chainCount) {
    let totalPuyos = 0;
    let groupBonus = 0;
    const colorSet = new Set();

    for (const group of groups) {
        totalPuyos += group.length;
        colorSet.add(group[0].color);
        const extra = Math.min(group.length, GROUP_BONUS.length - 1);
        groupBonus += GROUP_BONUS[extra] || 0;
    }

    const chainPower = chainCount < CHAIN_POWER.length ? CHAIN_POWER[chainCount] : CHAIN_POWER[CHAIN_POWER.length - 1];
    const colorB = colorSet.size < COLOR_BONUS.length ? COLOR_BONUS[colorSet.size] : COLOR_BONUS[COLOR_BONUS.length - 1];

    let multiplier = chainPower + colorB + groupBonus;
    if (multiplier === 0) multiplier = 1;

    return totalPuyos * 10 * multiplier;
}

// Single step of chain resolution
// Returns { type: 'pop', groups, score, chainCount, gravityMoves } or { type: 'gravity', moves } or { type: 'done' }
export function resolveStep(grid, chainCount) {
    const gravityMoves = applyGravity(grid);
    const groups = findGroups(grid);

    if (groups.length === 0) {
        return { type: 'done', gravityMoves };
    }

    const score = calculateScore(groups, chainCount);
    clearGroups(grid, groups);

    return {
        type: 'pop',
        groups,
        score,
        chainCount: chainCount + 1,
        gravityMoves,
    };
}

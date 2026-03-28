// Grid dimensions (2 hidden rows at top for spawning)
export const COLS = 6;
export const ROWS = 12;
export const HIDDEN_ROWS = 2;
export const TOTAL_ROWS = ROWS + HIDDEN_ROWS;

// Spawn position
export const SPAWN_COL = 2;
export const SPAWN_ROW = 1; // in hidden area (row 0 reserved for satellite above)

// Puyo colors
export const PUYO_COLORS = ['red', 'green', 'blue', 'yellow', 'purple'];

// Minimum group size to clear
export const MIN_GROUP_SIZE = 4;

// Timing (ms)
export const INITIAL_DROP_INTERVAL = 1000;
export const MIN_DROP_INTERVAL = 100;
export const LOCK_DELAY = 400;
export const GRAVITY_ANIM_DURATION = 150;
export const POP_ANIM_DURATION = 400;
export const DAS_DELAY = 170;
export const ARR_DELAY = 50;

// Speed curve
export const CLEARS_PER_LEVEL = 30;
export const DROP_SPEED_DECREASE = 50;

// Scoring - chain power table
export const CHAIN_POWER = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512];

// Color bonus (number of distinct colors cleared in one step)
export const COLOR_BONUS = [0, 0, 3, 6, 12, 24];

// Group bonus (extra puyos beyond 4 in a group)
export const GROUP_BONUS = [0, 0, 0, 0, 0, 2, 3, 4, 5, 6, 7, 10];

// Orientations: offset of satellite relative to pivot [dRow, dCol]
export const ORIENTATIONS = [
    [-1, 0],  // 0: up
    [0, 1],   // 1: right
    [1, 0],   // 2: down
    [0, -1],  // 3: left
];

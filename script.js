// ==================== 游戏切换 ====================
let currentGame = null;

document.getElementById('tetris-btn').addEventListener('click', () => {
    openGameModal('tetris');
});

document.getElementById('match-btn').addEventListener('click', () => {
    openGameModal('match');
});

document.getElementById('minesweeper-btn').addEventListener('click', () => {
    openGameModal('minesweeper');
});

document.getElementById('maze-btn').addEventListener('click', () => {
    openGameModal('maze');
});

document.getElementById('snake-btn').addEventListener('click', () => {
    openGameModal('snake');
});

document.getElementById('2048-btn').addEventListener('click', () => {
    openGameModal('2048');
});

document.getElementById('sokoban-btn').addEventListener('click', () => {
    openGameModal('sokoban');
});

document.getElementById('breakout-btn').addEventListener('click', () => {
    openGameModal('breakout');
});

document.getElementById('gomoku-btn').addEventListener('click', () => {
    openGameModal('gomoku');
});

document.getElementById('plane-btn').addEventListener('click', () => {
    openGameModal('plane');
});

document.getElementById('catch-btn').addEventListener('click', () => {
    openGameModal('catch');
});

document.getElementById('crush-btn').addEventListener('click', () => {
    openGameModal('crush');
});

document.getElementById('fruit-slice-btn').addEventListener('click', () => {
    openGameModal('fruit-slice');
});

document.getElementById('sudoku-btn').addEventListener('click', () => {
    openGameModal('sudoku');
});

// 弹窗控制
function openGameModal(game) {
    currentGame = game;
    const modal = document.getElementById('game-modal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // 隐藏所有游戏
    const allGames = ['tetris', 'match', 'minesweeper', 'maze', 'snake', '2048', 'sokoban', 'breakout', 'gomoku', 'plane', 'catch', 'crush'];
    allGames.forEach(g => {
        const gameElement = document.getElementById(`${g}-game`);
        if (gameElement) gameElement.style.display = 'none';
    });
    
    // 显示选中的游戏
    document.getElementById(`${game}-game`).style.display = 'block';
    
    // 初始化游戏
    if (game === 'tetris') {
        if (!tetrisInitialized) {
            // 绘制初始提示界面
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            for (let y = 0; y < ROWS; y++) {
                for (let x = 0; x < COLS; x++) {
                    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            }
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('点击"开始游戏"', canvas.width / 2, canvas.height / 2 - 10);
            ctx.font = '16px Arial';
            ctx.fillText('开始挑战', canvas.width / 2, canvas.height / 2 + 20);
            
            // 绘制下一个方块区域
            nextCtx.fillStyle = '#1a1a2e';
            nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
            
            // 重置UI显示
            document.getElementById('score').textContent = '0';
            document.getElementById('lines').textContent = '0';
            document.getElementById('level').textContent = '1';
        }
    } else if (game === 'match') {
        initMatchGame();
    } else if (game === 'minesweeper') {
        initMinesweeper();
    } else if (game === 'maze') {
        initMazeGame();
    } else if (game === 'snake') {
        initSnakeGame();
    } else if (game === '2048') {
        init2048Game();
    } else if (game === 'sokoban') {
        initSokobanGame();
    } else if (game === 'breakout') {
        initBreakoutGame();
    } else if (game === 'gomoku') {
        initGomokuGame();
    } else if (game === 'plane') {
        initPlaneGame();
    } else if (game === 'catch') {
        initCatchGame();
    } else if (game === 'crush') {
        initCrushGame();
    } else if (game === 'fruit-slice') {
        initFruitSliceGame();
    } else if (game === 'sudoku') {
        initSudokuGame();
    }
}

function closeGameModal() {
    const modal = document.getElementById('game-modal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // 停止所有游戏
    if (currentGame === 'tetris') {
        tetrisGameOver = true;
    }
    if (matchTimerInterval) clearInterval(matchTimerInterval);
    if (minesweeperTimerInterval) clearInterval(minesweeperTimerInterval);
    if (mazeTimerInterval) clearInterval(mazeTimerInterval);
    if (catchTimerInterval) clearInterval(catchTimerInterval);
    
    // 停止新游戏
    snakeGameRunning = false;
    breakoutGameRunning = false;
    planeGameRunning = false;
    catchGameRunning = false;
    
    currentGame = null;
}

document.getElementById('modal-close').addEventListener('click', closeGameModal);
document.getElementById('modal-overlay').addEventListener('click', closeGameModal);

// ESC键关闭弹窗
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentGame) {
        closeGameModal();
    }
});

// ==================== 俄罗斯方块 ====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas.getContext('2d');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;
nextCanvas.width = 4 * BLOCK_SIZE;
nextCanvas.height = 4 * BLOCK_SIZE;

let tetrisScore = 0;
let tetrisLines = 0;
let tetrisLevel = 1;
let tetrisGameOver = false;
let tetrisIsPaused = false;
let tetrisDropInterval = 1000;
let tetrisLastDropTime = 0;
let tetrisInitialized = false;

const SHAPES = [
    [[1, 1, 1, 1]], // I
    [[1, 1], [1, 1]], // O
    [[0, 1, 0], [1, 1, 1]], // T
    [[1, 0, 0], [1, 1, 1]], // L
    [[0, 0, 1], [1, 1, 1]], // J
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]]  // Z
];

const COLORS = [
    '#00f0f0', '#f0f000', '#a000f0', '#f0a000',
    '#0000f0', '#00f000', '#f00000'
];

let tetrisBoard = Array(ROWS).fill().map(() => Array(COLS).fill(0));
let currentPiece = null;
let nextPiece = null;

class Piece {
    constructor(shape, color) {
        this.shape = shape;
        this.color = color;
        this.x = Math.floor(COLS / 2) - Math.floor(shape[0].length / 2);
        this.y = 0;
    }

    draw(context = ctx, offsetX = 0, offsetY = 0) {
        context.fillStyle = this.color;
        context.strokeStyle = '#000';
        context.lineWidth = 2;
        
        this.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    const drawX = (this.x + x + offsetX) * BLOCK_SIZE;
                    const drawY = (this.y + y + offsetY) * BLOCK_SIZE;
                    context.fillRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
                    context.strokeRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
                }
            });
        });
    }

    move(dx, dy) {
        this.x += dx;
        this.y += dy;
        
        if (this.collides()) {
            this.x -= dx;
            this.y -= dy;
            return false;
        }
        return true;
    }

    rotate() {
        const rotated = this.shape[0].map((_, i) =>
            this.shape.map(row => row[i]).reverse()
        );
        
        const previousShape = this.shape;
        this.shape = rotated;
        
        if (this.collides()) {
            this.shape = previousShape;
            return false;
        }
        return true;
    }

    collides() {
        return this.shape.some((row, dy) =>
            row.some((value, dx) => {
                if (!value) return false;
                
                const newX = this.x + dx;
                const newY = this.y + dy;
                
                return (
                    newX < 0 ||
                    newX >= COLS ||
                    newY >= ROWS ||
                    (newY >= 0 && tetrisBoard[newY][newX])
                );
            })
        );
    }

    lock() {
        this.shape.forEach((row, dy) => {
            row.forEach((value, dx) => {
                if (value) {
                    const y = this.y + dy;
                    const x = this.x + dx;
                    if (y >= 0) {
                        tetrisBoard[y][x] = this.color;
                    }
                }
            });
        });
    }
}

function createPiece() {
    const index = Math.floor(Math.random() * SHAPES.length);
    return new Piece(SHAPES[index], COLORS[index]);
}

function initTetris() {
    tetrisBoard = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    tetrisScore = 0;
    tetrisLines = 0;
    tetrisLevel = 1;
    tetrisGameOver = false;
    tetrisIsPaused = false;
    tetrisDropInterval = 1000;
    tetrisLastDropTime = 0;
    
    nextPiece = createPiece();
    spawnPiece();
    updateTetrisUI();
    tetrisGameLoop(0);
}

function spawnPiece() {
    currentPiece = nextPiece;
    nextPiece = createPiece();
    
    if (currentPiece.collides()) {
        tetrisGameOver = true;
    }
}

function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
    }
    
    tetrisBoard.forEach((row, y) => {
        row.forEach((color, x) => {
            if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        });
    });
}

function drawNextPiece() {
    nextCtx.fillStyle = '#1a1a2e';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    if (nextPiece) {
        const offsetX = (4 - nextPiece.shape[0].length) / 2;
        const offsetY = (4 - nextPiece.shape.length) / 2;
        
        nextCtx.fillStyle = nextPiece.color;
        nextCtx.strokeStyle = '#000';
        nextCtx.lineWidth = 2;
        
        nextPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    const drawX = (x + offsetX) * BLOCK_SIZE;
                    const drawY = (y + offsetY) * BLOCK_SIZE;
                    nextCtx.fillRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
                    nextCtx.strokeRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
                }
            });
        });
    }
}

function clearLines() {
    let linesCleared = 0;
    
    for (let y = ROWS - 1; y >= 0; y--) {
        if (tetrisBoard[y].every(cell => cell !== 0)) {
            tetrisBoard.splice(y, 1);
            tetrisBoard.unshift(Array(COLS).fill(0));
            linesCleared++;
            y++;
        }
    }
    
    if (linesCleared > 0) {
        tetrisLines += linesCleared;
        tetrisScore += [0, 100, 300, 500, 800][linesCleared] * tetrisLevel;
        tetrisLevel = Math.floor(tetrisLines / 10) + 1;
        tetrisDropInterval = Math.max(100, 1000 - (tetrisLevel - 1) * 100);
    }
}

function drop() {
    if (!currentPiece.move(0, 1)) {
        currentPiece.lock();
        clearLines();
        spawnPiece();
    }
}

function hardDrop() {
    while (currentPiece.move(0, 1)) {
        tetrisScore += 2;
    }
    currentPiece.lock();
    clearLines();
    spawnPiece();
}

let lastMoveTime = 0;
const moveDelay = 100;

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'tetris' || tetrisGameOver || tetrisIsPaused) return;
    
    const now = Date.now();
    
    if (e.key === 'ArrowLeft' && now - lastMoveTime > moveDelay) {
        currentPiece.move(-1, 0);
        lastMoveTime = now;
    } else if (e.key === 'ArrowRight' && now - lastMoveTime > moveDelay) {
        currentPiece.move(1, 0);
        lastMoveTime = now;
    } else if (e.key === 'ArrowDown') {
        drop();
    } else if (e.key === 'ArrowUp') {
        currentPiece.rotate();
    } else if (e.key === ' ') {
        e.preventDefault();
        hardDrop();
    }
});

function updateTetrisUI() {
    document.getElementById('score').textContent = tetrisScore;
    document.getElementById('lines').textContent = tetrisLines;
    document.getElementById('level').textContent = tetrisLevel;
}

function tetrisGameLoop(timestamp) {
    if (currentGame !== 'tetris') return;
    
    if (tetrisGameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = '24px Arial';
        ctx.fillText('得分: ' + tetrisScore, canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('行数: ' + tetrisLines, canvas.width / 2, canvas.height / 2 + 40);
        return;
    }
    
    if (tetrisIsPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('暂停', canvas.width / 2, canvas.height / 2);
        requestAnimationFrame(tetrisGameLoop);
        return;
    }
    
    if (timestamp - tetrisLastDropTime > tetrisDropInterval) {
        drop();
        tetrisLastDropTime = timestamp;
    }
    
    drawBoard();
    if (currentPiece) {
        currentPiece.draw();
    }
    drawNextPiece();
    updateTetrisUI();
    
    requestAnimationFrame(tetrisGameLoop);
}

function restartTetris() {
    tetrisBoard = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    tetrisScore = 0;
    tetrisLines = 0;
    tetrisLevel = 1;
    tetrisGameOver = false;
    tetrisIsPaused = false;
    tetrisDropInterval = 1000;
    tetrisLastDropTime = 0;
    nextPiece = createPiece();
    spawnPiece();
    updateTetrisUI();
    tetrisGameLoop(0);
}

document.getElementById('restart-btn').addEventListener('click', () => {
    if (!tetrisInitialized) {
        // 首次开始游戏
        tetrisInitialized = true;
        initTetris();
        document.getElementById('restart-btn').innerHTML = '<span>🔄</span> 重新开始';
    } else {
        // 重新开始游戏
        restartTetris();
    }
});

document.getElementById('pause-btn').addEventListener('click', () => {
    if (!tetrisInitialized) return;
    if (!tetrisGameOver) {
        tetrisIsPaused = !tetrisIsPaused;
        document.getElementById('pause-btn').innerHTML = tetrisIsPaused ? '<span>▶️</span> 继续' : '<span>⏸️</span> 暂停';
    }
});


// ==================== 连连看游戏 ====================
const MATCH_ICONS = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🥝', '🍍', '🥭', '🍈', '🍏', '🫐', '🥥'];
const MATCH_ROWS = 8;
const MATCH_COLS = 10;

let matchBoard = [];
let matchSelected = null;
let matchPairs = 0;
let matchScore = 0;
let matchTimer = 0;
let matchTimerInterval = null;
let matchGameOver = false;

function initMatchGame() {
    matchGameOver = false;
    matchSelected = null;
    matchScore = 0;
    matchTimer = 0;
    
    if (matchTimerInterval) {
        clearInterval(matchTimerInterval);
    }
    
    createMatchBoard();
    renderMatchBoard();
    updateMatchUI();
    
    matchTimerInterval = setInterval(() => {
        matchTimer++;
        updateMatchUI();
    }, 1000);
}

function createMatchBoard() {
    const totalCells = MATCH_ROWS * MATCH_COLS;
    const pairsNeeded = totalCells / 2;
    
    let icons = [];
    for (let i = 0; i < pairsNeeded; i++) {
        const icon = MATCH_ICONS[i % MATCH_ICONS.length];
        icons.push(icon, icon);
    }
    
    icons = shuffleArray(icons);
    
    matchBoard = [];
    for (let i = 0; i < MATCH_ROWS; i++) {
        matchBoard[i] = [];
        for (let j = 0; j < MATCH_COLS; j++) {
            matchBoard[i][j] = {
                icon: icons[i * MATCH_COLS + j],
                matched: false
            };
        }
    }
    
    matchPairs = pairsNeeded;
}

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function renderMatchBoard() {
    const boardElement = document.getElementById('match-board');
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${MATCH_COLS}, 50px)`;
    boardElement.style.gridTemplateRows = `repeat(${MATCH_ROWS}, 50px)`;
    
    for (let row = 0; row < MATCH_ROWS; row++) {
        for (let col = 0; col < MATCH_COLS; col++) {
            const cell = matchBoard[row][col];
            const cellElement = document.createElement('div');
            cellElement.className = 'match-cell';
            cellElement.dataset.row = row;
            cellElement.dataset.col = col;
            
            if (!cell.matched) {
                cellElement.textContent = cell.icon;
                cellElement.addEventListener('click', () => handleMatchClick(row, col));
            } else {
                cellElement.classList.add('matched');
            }
            
            if (matchSelected && matchSelected.row === row && matchSelected.col === col) {
                cellElement.classList.add('selected');
            }
            
            boardElement.appendChild(cellElement);
        }
    }
}

function handleMatchClick(row, col) {
    if (matchGameOver || matchBoard[row][col].matched) return;
    
    if (!matchSelected) {
        matchSelected = { row, col };
        renderMatchBoard();
    } else if (matchSelected.row === row && matchSelected.col === col) {
        matchSelected = null;
        renderMatchBoard();
    } else {
        const cell1 = matchBoard[matchSelected.row][matchSelected.col];
        const cell2 = matchBoard[row][col];
        
        if (cell1.icon === cell2.icon) {
            if (canConnect(matchSelected.row, matchSelected.col, row, col)) {
                cell1.matched = true;
                cell2.matched = true;
                matchPairs--;
                matchScore += 100;
                
                drawConnection(matchSelected.row, matchSelected.col, row, col);
                
                setTimeout(() => {
                    matchSelected = null;
                    renderMatchBoard();
                    
                    if (matchPairs === 0) {
                        matchGameOver = true;
                        clearInterval(matchTimerInterval);
                        setTimeout(() => alert(`恭喜通关！用时 ${matchTimer} 秒，得分 ${matchScore}`), 100);
                    }
                }, 300);
            } else {
                matchSelected = null;
                renderMatchBoard();
            }
        } else {
            matchSelected = null;
            renderMatchBoard();
        }
    }
}

function canConnect(row1, col1, row2, col2) {
    if (row1 === row2) {
        if (isPathClear(row1, Math.min(col1, col2), row1, Math.max(col1, col2), 'horizontal')) {
            return true;
        }
    }
    if (col1 === col2) {
        if (isPathClear(Math.min(row1, row2), col1, Math.max(row1, row2), col1, 'vertical')) {
            return true;
        }
    }
    
    if (isPathClear(row1, Math.min(col1, col2), row1, Math.max(col1, col2), 'horizontal') &&
        isPathClear(Math.min(row1, row2), col2, Math.max(row1, row2), col2, 'vertical') &&
        (matchBoard[row1][col2].matched || (row1 === row2 && col2 === col1))) {
        return true;
    }
    
    if (isPathClear(Math.min(row1, row2), col1, Math.max(row1, row2), col1, 'vertical') &&
        isPathClear(row2, Math.min(col1, col2), row2, Math.max(col1, col2), 'horizontal') &&
        (matchBoard[row2][col1].matched || (row2 === row1 && col1 === col2))) {
        return true;
    }
    
    return false;
}

function isPathClear(start1, start2, end1, end2, direction) {
    if (direction === 'horizontal') {
        for (let col = start2 + 1; col < end2; col++) {
            if (!matchBoard[start1][col].matched) {
                return false;
            }
        }
    } else {
        for (let row = start1 + 1; row < end1; row++) {
            if (!matchBoard[row][start2].matched) {
                return false;
            }
        }
    }
    return true;
}

function drawConnection(row1, col1, row2, col2) {
    const boardElement = document.getElementById('match-board');
    const cells = boardElement.querySelectorAll('.match-cell');
    
    cells.forEach((cell, index) => {
        const row = Math.floor(index / MATCH_COLS);
        const col = index % MATCH_COLS;
        
        if ((row === row1 && col === col1) || (row === row2 && col === col2)) {
            cell.classList.add('connecting');
        }
    });
}

function giveHint() {
    if (matchGameOver) return;
    
    for (let r1 = 0; r1 < MATCH_ROWS; r1++) {
        for (let c1 = 0; c1 < MATCH_COLS; c1++) {
            if (matchBoard[r1][c1].matched) continue;
            
            for (let r2 = 0; r2 < MATCH_ROWS; r2++) {
                for (let c2 = 0; c2 < MATCH_COLS; c2++) {
                    if (r1 === r2 && c1 === c2) continue;
                    if (matchBoard[r2][c2].matched) continue;
                    
                    if (matchBoard[r1][c1].icon === matchBoard[r2][c2].icon &&
                        canConnect(r1, c1, r2, c2)) {
                        const boardElement = document.getElementById('match-board');
                        const cells = boardElement.querySelectorAll('.match-cell');
                        const index1 = r1 * MATCH_COLS + c1;
                        const index2 = r2 * MATCH_COLS + c2;
                        
                        cells[index1].classList.add('hint');
                        cells[index2].classList.add('hint');
                        
                        setTimeout(() => {
                            cells[index1].classList.remove('hint');
                            cells[index2].classList.remove('hint');
                        }, 1000);
                        
                        matchScore = Math.max(0, matchScore - 20);
                        updateMatchUI();
                        return;
                    }
                }
            }
        }
    }
    
    alert('没有可用的提示了！');
}

function updateMatchUI() {
    document.getElementById('match-pairs').textContent = matchPairs;
    document.getElementById('match-timer').textContent = matchTimer;
    document.getElementById('match-score').textContent = matchScore;
}

document.getElementById('match-restart-btn').addEventListener('click', initMatchGame);
document.getElementById('match-hint-btn').addEventListener('click', giveHint);


// ==================== 扫雷游戏 ====================
let minesweeperBoard = [];
let minesweeperRevealed = [];
let minesweeperFlagged = [];
let minesweeperRows = 9;
let minesweeperCols = 9;
let minesweeperMines = 10;
let minesweeperTimer = 0;
let minesweeperTimerInterval = null;
let minesweeperGameOver = false;
let minesweeperGameStarted = false;

const difficulties = {
    easy: { rows: 9, cols: 9, mines: 10 },
    medium: { rows: 16, cols: 16, mines: 40 },
    hard: { rows: 16, cols: 30, mines: 99 }
};

function initMinesweeper() {
    const difficulty = document.getElementById('difficulty-select').value;
    const config = difficulties[difficulty];
    
    minesweeperRows = config.rows;
    minesweeperCols = config.cols;
    minesweeperMines = config.mines;
    minesweeperTimer = 0;
    minesweeperGameOver = false;
    minesweeperGameStarted = false;
    
    if (minesweeperTimerInterval) {
        clearInterval(minesweeperTimerInterval);
    }
    
    minesweeperBoard = Array(minesweeperRows).fill().map(() => Array(minesweeperCols).fill(0));
    minesweeperRevealed = Array(minesweeperRows).fill().map(() => Array(minesweeperCols).fill(false));
    minesweeperFlagged = Array(minesweeperRows).fill().map(() => Array(minesweeperCols).fill(false));
    
    renderMinesweeperBoard();
    updateMinesweeperUI();
}

function placeMines(firstRow, firstCol) {
    let minesPlaced = 0;
    while (minesPlaced < minesweeperMines) {
        const row = Math.floor(Math.random() * minesweeperRows);
        const col = Math.floor(Math.random() * minesweeperCols);
        
        if (minesweeperBoard[row][col] !== -1 && 
            !(row === firstRow && col === firstCol) &&
            Math.abs(row - firstRow) > 1 || Math.abs(col - firstCol) > 1) {
            minesweeperBoard[row][col] = -1;
            minesPlaced++;
        }
    }
    
    for (let row = 0; row < minesweeperRows; row++) {
        for (let col = 0; col < minesweeperCols; col++) {
            if (minesweeperBoard[row][col] !== -1) {
                minesweeperBoard[row][col] = countAdjacentMines(row, col);
            }
        }
    }
}

function countAdjacentMines(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const newRow = row + dr;
            const newCol = col + dc;
            if (newRow >= 0 && newRow < minesweeperRows && 
                newCol >= 0 && newCol < minesweeperCols && 
                minesweeperBoard[newRow][newCol] === -1) {
                count++;
            }
        }
    }
    return count;
}

function renderMinesweeperBoard() {
    const boardElement = document.getElementById('minesweeper-board');
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${minesweeperCols}, 36px)`;
    
    for (let row = 0; row < minesweeperRows; row++) {
        for (let col = 0; col < minesweeperCols; col++) {
            const cell = document.createElement('div');
            cell.className = 'mine-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            if (minesweeperRevealed[row][col]) {
                cell.classList.add('revealed');
                if (minesweeperBoard[row][col] === -1) {
                    cell.textContent = '💣';
                    cell.classList.add('mine');
                } else if (minesweeperBoard[row][col] > 0) {
                    cell.textContent = minesweeperBoard[row][col];
                    cell.classList.add(`number-${minesweeperBoard[row][col]}`);
                }
            } else if (minesweeperFlagged[row][col]) {
                cell.textContent = '🚩';
                cell.classList.add('flagged');
            }
            
            cell.addEventListener('click', () => handleMinesweeperClick(row, col));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleMinesweeperRightClick(row, col);
            });
            
            boardElement.appendChild(cell);
        }
    }
}

function handleMinesweeperClick(row, col) {
    if (minesweeperGameOver || minesweeperRevealed[row][col] || minesweeperFlagged[row][col]) return;
    
    if (!minesweeperGameStarted) {
        minesweeperGameStarted = true;
        placeMines(row, col);
        minesweeperTimerInterval = setInterval(() => {
            minesweeperTimer++;
            updateMinesweeperUI();
        }, 1000);
    }
    
    revealCell(row, col);
    renderMinesweeperBoard();
    checkWin();
}

function handleMinesweeperRightClick(row, col) {
    if (minesweeperGameOver || minesweeperRevealed[row][col]) return;
    
    minesweeperFlagged[row][col] = !minesweeperFlagged[row][col];
    renderMinesweeperBoard();
    updateMinesweeperUI();
}

function revealCell(row, col) {
    if (row < 0 || row >= minesweeperRows || col < 0 || col >= minesweeperCols) return;
    if (minesweeperRevealed[row][col] || minesweeperFlagged[row][col]) return;
    
    minesweeperRevealed[row][col] = true;
    
    if (minesweeperBoard[row][col] === -1) {
        minesweeperGameOver = true;
        clearInterval(minesweeperTimerInterval);
        revealAllMines();
        setTimeout(() => alert('游戏结束！你踩到地雷了！'), 100);
        return;
    }
    
    if (minesweeperBoard[row][col] === 0) {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                revealCell(row + dr, col + dc);
            }
        }
    }
}

function revealAllMines() {
    for (let row = 0; row < minesweeperRows; row++) {
        for (let col = 0; col < minesweeperCols; col++) {
            if (minesweeperBoard[row][col] === -1) {
                minesweeperRevealed[row][col] = true;
            }
        }
    }
    renderMinesweeperBoard();
}

function checkWin() {
    let revealedCount = 0;
    for (let row = 0; row < minesweeperRows; row++) {
        for (let col = 0; col < minesweeperCols; col++) {
            if (minesweeperRevealed[row][col]) revealedCount++;
        }
    }
    
    if (revealedCount === minesweeperRows * minesweeperCols - minesweeperMines) {
        minesweeperGameOver = true;
        clearInterval(minesweeperTimerInterval);
        setTimeout(() => alert(`恭喜通关！用时 ${minesweeperTimer} 秒`), 100);
    }
}

function updateMinesweeperUI() {
    let flaggedCount = 0;
    for (let row = 0; row < minesweeperRows; row++) {
        for (let col = 0; col < minesweeperCols; col++) {
            if (minesweeperFlagged[row][col]) flaggedCount++;
        }
    }
    document.getElementById('mines-left').textContent = minesweeperMines - flaggedCount;
    document.getElementById('timer').textContent = minesweeperTimer;
}

document.getElementById('minesweeper-restart-btn').addEventListener('click', initMinesweeper);
document.getElementById('difficulty-select').addEventListener('change', initMinesweeper);


// ==================== 迷宫游戏 ====================
const mazeCanvas = document.getElementById('maze-canvas');
const mazeCtx = mazeCanvas.getContext('2d');

let mazeSize = 21;
let mazeCellSize = 20;
let mazeGrid = [];
let mazePlayer = { x: 0, y: 0 };
let mazeEnd = { x: 0, y: 0 };
let mazeSteps = 0;
let mazeTimer = 0;
let mazeTimerInterval = null;
let mazeGameOver = false;

function initMazeGame() {
    mazeSize = parseInt(document.getElementById('maze-difficulty').value);
    mazeCellSize = Math.min(24, Math.floor(500 / mazeSize));
    mazeCanvas.width = mazeSize * mazeCellSize;
    mazeCanvas.height = mazeSize * mazeCellSize;
    
    mazeSteps = 0;
    mazeTimer = 0;
    mazeGameOver = false;
    
    if (mazeTimerInterval) {
        clearInterval(mazeTimerInterval);
    }
    
    generateMaze();
    mazePlayer = { x: 0, y: 0 };
    mazeEnd = { x: mazeSize - 1, y: mazeSize - 1 };
    
    drawMaze();
    updateMazeUI();
    
    mazeTimerInterval = setInterval(() => {
        mazeTimer++;
        updateMazeUI();
    }, 1000);
}

function generateMaze() {
    mazeGrid = Array(mazeSize).fill().map(() => Array(mazeSize).fill(1));
    
    const stack = [];
    const start = { x: 0, y: 0 };
    mazeGrid[0][0] = 0;
    stack.push(start);
    
    while (stack.length > 0) {
        const current = stack[stack.length - 1];
        const neighbors = [];
        
        const directions = [
            { dx: 0, dy: -2 },
            { dx: 2, dy: 0 },
            { dx: 0, dy: 2 },
            { dx: -2, dy: 0 }
        ];
        
        directions.forEach(dir => {
            const nx = current.x + dir.dx;
            const ny = current.y + dir.dy;
            
            if (nx >= 0 && nx < mazeSize && ny >= 0 && ny < mazeSize && mazeGrid[ny][nx] === 1) {
                neighbors.push({ x: nx, y: ny, dx: dir.dx, dy: dir.dy });
            }
        });
        
        if (neighbors.length > 0) {
            const next = neighbors[Math.floor(Math.random() * neighbors.length)];
            mazeGrid[next.y][next.x] = 0;
            mazeGrid[current.y + next.dy / 2][current.x + next.dx / 2] = 0;
            stack.push({ x: next.x, y: next.y });
        } else {
            stack.pop();
        }
    }
}

function drawMaze() {
    mazeCtx.clearRect(0, 0, mazeCanvas.width, mazeCanvas.height);
    
    for (let y = 0; y < mazeSize; y++) {
        for (let x = 0; x < mazeSize; x++) {
            if (mazeGrid[y][x] === 1) {
                mazeCtx.fillStyle = '#1e293b';
                mazeCtx.fillRect(x * mazeCellSize, y * mazeCellSize, mazeCellSize, mazeCellSize);
            } else {
                mazeCtx.fillStyle = '#f8fafc';
                mazeCtx.fillRect(x * mazeCellSize, y * mazeCellSize, mazeCellSize, mazeCellSize);
            }
        }
    }
    
    mazeCtx.fillStyle = '#10b981';
    mazeCtx.fillRect(mazeEnd.x * mazeCellSize + 2, mazeEnd.y * mazeCellSize + 2, 
                     mazeCellSize - 4, mazeCellSize - 4);
    
    mazeCtx.fillStyle = '#4f46e5';
    mazeCtx.beginPath();
    mazeCtx.arc(mazePlayer.x * mazeCellSize + mazeCellSize / 2, 
                mazePlayer.y * mazeCellSize + mazeCellSize / 2, 
                mazeCellSize / 3, 0, Math.PI * 2);
    mazeCtx.fill();
}

function moveMazePlayer(dx, dy) {
    if (mazeGameOver) return;
    
    const newX = mazePlayer.x + dx;
    const newY = mazePlayer.y + dy;
    
    if (newX >= 0 && newX < mazeSize && newY >= 0 && newY < mazeSize && mazeGrid[newY][newX] === 0) {
        mazePlayer.x = newX;
        mazePlayer.y = newY;
        mazeSteps++;
        drawMaze();
        updateMazeUI();
        
        if (mazePlayer.x === mazeEnd.x && mazePlayer.y === mazeEnd.y) {
            mazeGameOver = true;
            clearInterval(mazeTimerInterval);
            setTimeout(() => alert(`恭喜通关！用时 ${mazeTimer} 秒，步数 ${mazeSteps}`), 100);
        }
    }
}

function updateMazeUI() {
    document.getElementById('maze-steps').textContent = mazeSteps;
    document.getElementById('maze-timer').textContent = mazeTimer;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'maze') return;
    
    switch(e.key) {
        case 'ArrowUp':
            e.preventDefault();
            moveMazePlayer(0, -1);
            break;
        case 'ArrowDown':
            e.preventDefault();
            moveMazePlayer(0, 1);
            break;
        case 'ArrowLeft':
            e.preventDefault();
            moveMazePlayer(-1, 0);
            break;
        case 'ArrowRight':
            e.preventDefault();
            moveMazePlayer(1, 0);
            break;
    }
});

document.getElementById('maze-restart-btn').addEventListener('click', initMazeGame);
document.getElementById('maze-difficulty').addEventListener('change', initMazeGame);


// ==================== 贪吃蛇游戏 ====================
let snakeCanvas, snakeCtx;
const SNAKE_GRID_SIZE = 30;
let SNAKE_CELL_SIZE;

let snake = [];
let snakeDirection = { x: 1, y: 0 };
let snakeFood = {};
let snakeScore = 0;
let snakeSpeed = 1;
let snakeGameOver = false;
let snakeGameRunning = false;
let snakeLastUpdate = 0;
let snakeUpdateInterval = 150;

function initSnakeGame() {
    // 初始化canvas
    if (!snakeCanvas) {
        snakeCanvas = document.getElementById('snake-canvas');
        snakeCtx = snakeCanvas.getContext('2d');
        snakeCanvas.width = 600;
        snakeCanvas.height = 600;
        SNAKE_CELL_SIZE = snakeCanvas.width / SNAKE_GRID_SIZE;
    }
    
    snake = [
        { x: 15, y: 15 },
        { x: 14, y: 15 },
        { x: 13, y: 15 }
    ];
    snakeDirection = { x: 1, y: 0 };
    snakeScore = 0;
    snakeSpeed = 1;
    snakeGameOver = false;
    snakeGameRunning = true;
    snakeUpdateInterval = 150;
    
    generateSnakeFood();
    updateSnakeUI();
    snakeGameLoop(0);
}

function generateSnakeFood() {
    do {
        snakeFood = {
            x: Math.floor(Math.random() * SNAKE_GRID_SIZE),
            y: Math.floor(Math.random() * SNAKE_GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === snakeFood.x && segment.y === snakeFood.y));
}

function drawSnake() {
    snakeCtx.fillStyle = '#0f172a';
    snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    
    // 绘制网格
    snakeCtx.strokeStyle = '#1e293b';
    snakeCtx.lineWidth = 1;
    for (let i = 0; i <= SNAKE_GRID_SIZE; i++) {
        snakeCtx.beginPath();
        snakeCtx.moveTo(i * SNAKE_CELL_SIZE, 0);
        snakeCtx.lineTo(i * SNAKE_CELL_SIZE, snakeCanvas.height);
        snakeCtx.stroke();
        
        snakeCtx.beginPath();
        snakeCtx.moveTo(0, i * SNAKE_CELL_SIZE);
        snakeCtx.lineTo(snakeCanvas.width, i * SNAKE_CELL_SIZE);
        snakeCtx.stroke();
    }
    
    // 绘制蛇
    snake.forEach((segment, index) => {
        snakeCtx.fillStyle = index === 0 ? '#10b981' : '#34d399';
        snakeCtx.fillRect(
            segment.x * SNAKE_CELL_SIZE + 1,
            segment.y * SNAKE_CELL_SIZE + 1,
            SNAKE_CELL_SIZE - 2,
            SNAKE_CELL_SIZE - 2
        );
    });
    
    // 绘制食物
    snakeCtx.fillStyle = '#ef4444';
    snakeCtx.beginPath();
    snakeCtx.arc(
        snakeFood.x * SNAKE_CELL_SIZE + SNAKE_CELL_SIZE / 2,
        snakeFood.y * SNAKE_CELL_SIZE + SNAKE_CELL_SIZE / 2,
        SNAKE_CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    snakeCtx.fill();
}

function updateSnake() {
    const head = { x: snake[0].x + snakeDirection.x, y: snake[0].y + snakeDirection.y };
    
    // 检查碰撞
    if (head.x < 0 || head.x >= SNAKE_GRID_SIZE || head.y < 0 || head.y >= SNAKE_GRID_SIZE ||
        snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        snakeGameOver = true;
        snakeGameRunning = false;
        return;
    }
    
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === snakeFood.x && head.y === snakeFood.y) {
        snakeScore += 10;
        snakeSpeed = Math.floor(snakeScore / 50) + 1;
        snakeUpdateInterval = Math.max(50, 150 - snakeSpeed * 10);
        generateSnakeFood();
        updateSnakeUI();
    } else {
        snake.pop();
    }
}

function snakeGameLoop(timestamp) {
    if (!snakeGameRunning || currentGame !== 'snake') return;
    
    if (snakeGameOver) {
        snakeCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
        snakeCtx.fillStyle = '#fff';
        snakeCtx.font = 'bold 36px Arial';
        snakeCtx.textAlign = 'center';
        snakeCtx.fillText('游戏结束!', snakeCanvas.width / 2, snakeCanvas.height / 2 - 20);
        snakeCtx.font = '24px Arial';
        snakeCtx.fillText('得分: ' + snakeScore, snakeCanvas.width / 2, snakeCanvas.height / 2 + 20);
        return;
    }
    
    if (timestamp - snakeLastUpdate > snakeUpdateInterval) {
        updateSnake();
        drawSnake();
        snakeLastUpdate = timestamp;
    }
    
    requestAnimationFrame(snakeGameLoop);
}

function updateSnakeUI() {
    document.getElementById('snake-score').textContent = snakeScore;
    document.getElementById('snake-length').textContent = snake.length;
    document.getElementById('snake-speed').textContent = snakeSpeed;
}

let snakeNextDirection = null;

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'snake' || !snakeGameRunning) return;
    
    if (e.key === 'ArrowUp' && snakeDirection.y === 0) {
        snakeNextDirection = { x: 0, y: -1 };
    } else if (e.key === 'ArrowDown' && snakeDirection.y === 0) {
        snakeNextDirection = { x: 0, y: 1 };
    } else if (e.key === 'ArrowLeft' && snakeDirection.x === 0) {
        snakeNextDirection = { x: -1, y: 0 };
    } else if (e.key === 'ArrowRight' && snakeDirection.x === 0) {
        snakeNextDirection = { x: 1, y: 0 };
    }
    
    if (snakeNextDirection) {
        snakeDirection = snakeNextDirection;
        snakeNextDirection = null;
    }
});

document.getElementById('snake-restart-btn').addEventListener('click', initSnakeGame);


// ==================== 2048游戏 ====================
let game2048Board = [];
let game2048Score = 0;
let game2048Best = localStorage.getItem('2048-best') || 0;
let game2048Moved = false;

function init2048Game() {
    game2048Board = Array(4).fill().map(() => Array(4).fill(0));
    game2048Score = 0;
    game2048Moved = false;
    
    addRandom2048Tile();
    addRandom2048Tile();
    render2048Board();
    update2048UI();
}

function addRandom2048Tile() {
    const emptyCells = [];
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (game2048Board[i][j] === 0) {
                emptyCells.push({ i, j });
            }
        }
    }
    
    if (emptyCells.length > 0) {
        const { i, j } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        game2048Board[i][j] = Math.random() < 0.9 ? 2 : 4;
    }
}

function render2048Board() {
    const boardElement = document.getElementById('2048-board');
    boardElement.innerHTML = '';
    
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            const tile = document.createElement('div');
            tile.className = 'tile-2048';
            const value = game2048Board[i][j];
            
            if (value > 0) {
                tile.textContent = value;
                tile.classList.add(`tile-${value > 2048 ? 'super' : value}`);
            }
            
            boardElement.appendChild(tile);
        }
    }
}

function move2048(direction) {
    game2048Moved = false;
    const oldBoard = game2048Board.map(row => [...row]);
    
    if (direction === 'left' || direction === 'right') {
        for (let i = 0; i < 4; i++) {
            let row = game2048Board[i].filter(val => val !== 0);
            if (direction === 'right') row.reverse();
            
            for (let j = 0; j < row.length - 1; j++) {
                if (row[j] === row[j + 1]) {
                    row[j] *= 2;
                    game2048Score += row[j];
                    row.splice(j + 1, 1);
                }
            }
            
            while (row.length < 4) row.push(0);
            if (direction === 'right') row.reverse();
            game2048Board[i] = row;
        }
    } else {
        for (let j = 0; j < 4; j++) {
            let col = [];
            for (let i = 0; i < 4; i++) {
                if (game2048Board[i][j] !== 0) col.push(game2048Board[i][j]);
            }
            if (direction === 'down') col.reverse();
            
            for (let i = 0; i < col.length - 1; i++) {
                if (col[i] === col[i + 1]) {
                    col[i] *= 2;
                    game2048Score += col[i];
                    col.splice(i + 1, 1);
                }
            }
            
            while (col.length < 4) col.push(0);
            if (direction === 'down') col.reverse();
            
            for (let i = 0; i < 4; i++) {
                game2048Board[i][j] = col[i];
            }
        }
    }
    
    // 检查是否移动了
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (oldBoard[i][j] !== game2048Board[i][j]) {
                game2048Moved = true;
                break;
            }
        }
        if (game2048Moved) break;
    }
    
    if (game2048Moved) {
        addRandom2048Tile();
        render2048Board();
        update2048UI();
        
        if (check2048GameOver()) {
            setTimeout(() => alert('游戏结束！得分: ' + game2048Score), 100);
        } else if (check2048Win()) {
            setTimeout(() => {
                if (confirm('恭喜达到2048！继续游戏？')) {
                    // 继续游戏
                } else {
                    init2048Game();
                }
            }, 100);
        }
    }
}

function check2048GameOver() {
    // 检查是否还有空格
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (game2048Board[i][j] === 0) return false;
        }
    }
    
    // 检查是否还能合并
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
            if (game2048Board[i][j] === game2048Board[i][j + 1]) return false;
            if (game2048Board[j][i] === game2048Board[j + 1][i]) return false;
        }
    }
    
    return true;
}

function check2048Win() {
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (game2048Board[i][j] === 2048) return true;
        }
    }
    return false;
}

function update2048UI() {
    document.getElementById('2048-score').textContent = game2048Score;
    if (game2048Score > game2048Best) {
        game2048Best = game2048Score;
        localStorage.setItem('2048-best', game2048Best);
    }
    document.getElementById('2048-best').textContent = game2048Best;
    
    let maxTile = 0;
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            maxTile = Math.max(maxTile, game2048Board[i][j]);
        }
    }
    document.getElementById('2048-max').textContent = maxTile;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== '2048') return;
    
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        move2048('up');
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        move2048('down');
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move2048('left');
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        move2048('right');
    }
});

document.getElementById('2048-restart-btn').addEventListener('click', init2048Game);


// ==================== 推箱子游戏 ====================
let sokobanCanvas, sokobanCtx;

let sokobanLevel = 1;
let sokobanSteps = 0;
let sokobanHistory = [];
let sokobanMap = [];
let sokobanPlayer = { x: 0, y: 0 };
let sokobanCellSize = 40;

const sokobanLevels = [
    {
        map: [
            '########',
            '#      #',
            '#  $.  #',
            '# $@$  #',
            '#  .$  #',
            '#      #',
            '########'
        ]
    },
    {
        map: [
            '  ######',
            '###    #',
            '#  $ $ #',
            '# #.#. #',
            '#  $ $ #',
            '### @  #',
            '  ######'
        ]
    }
];

function initSokobanGame() {
    // 初始化canvas
    if (!sokobanCanvas) {
        sokobanCanvas = document.getElementById('sokoban-canvas');
        sokobanCtx = sokobanCanvas.getContext('2d');
        sokobanCanvas.width = 600;
        sokobanCanvas.height = 600;
    }
    
    sokobanSteps = 0;
    sokobanHistory = [];
    loadSokobanLevel(sokobanLevel - 1);
    drawSokoban();
    updateSokobanUI();
}

function loadSokobanLevel(levelIndex) {
    const level = sokobanLevels[levelIndex % sokobanLevels.length];
    sokobanMap = level.map.map(row => row.split(''));
    
    // 找到玩家位置
    for (let y = 0; y < sokobanMap.length; y++) {
        for (let x = 0; x < sokobanMap[y].length; x++) {
            if (sokobanMap[y][x] === '@') {
                sokobanPlayer = { x, y };
                sokobanMap[y][x] = ' ';
            }
        }
    }
    
    sokobanCellSize = Math.min(
        Math.floor(sokobanCanvas.width / sokobanMap[0].length),
        Math.floor(sokobanCanvas.height / sokobanMap.length)
    );
}

function drawSokoban() {
    sokobanCtx.fillStyle = '#2d3748';
    sokobanCtx.fillRect(0, 0, sokobanCanvas.width, sokobanCanvas.height);
    
    const offsetX = (sokobanCanvas.width - sokobanMap[0].length * sokobanCellSize) / 2;
    const offsetY = (sokobanCanvas.height - sokobanMap.length * sokobanCellSize) / 2;
    
    for (let y = 0; y < sokobanMap.length; y++) {
        for (let x = 0; x < sokobanMap[y].length; x++) {
            const px = offsetX + x * sokobanCellSize;
            const py = offsetY + y * sokobanCellSize;
            
            const cell = sokobanMap[y][x];
            
            if (cell === '#') {
                sokobanCtx.fillStyle = '#4a5568';
                sokobanCtx.fillRect(px, py, sokobanCellSize, sokobanCellSize);
            } else if (cell === '.') {
                sokobanCtx.fillStyle = '#1a202c';
                sokobanCtx.fillRect(px, py, sokobanCellSize, sokobanCellSize);
                sokobanCtx.strokeStyle = '#f59e0b';
                sokobanCtx.lineWidth = 3;
                sokobanCtx.strokeRect(px + 5, py + 5, sokobanCellSize - 10, sokobanCellSize - 10);
            } else if (cell === '$') {
                sokobanCtx.fillStyle = '#92400e';
                sokobanCtx.fillRect(px + 5, py + 5, sokobanCellSize - 10, sokobanCellSize - 10);
            } else if (cell === '*') {
                sokobanCtx.fillStyle = '#10b981';
                sokobanCtx.fillRect(px + 5, py + 5, sokobanCellSize - 10, sokobanCellSize - 10);
            }
        }
    }
    
    // 绘制玩家
    const px = offsetX + sokobanPlayer.x * sokobanCellSize;
    const py = offsetY + sokobanPlayer.y * sokobanCellSize;
    sokobanCtx.fillStyle = '#3b82f6';
    sokobanCtx.beginPath();
    sokobanCtx.arc(px + sokobanCellSize / 2, py + sokobanCellSize / 2, sokobanCellSize / 3, 0, Math.PI * 2);
    sokobanCtx.fill();
}

function moveSokoban(dx, dy) {
    const newX = sokobanPlayer.x + dx;
    const newY = sokobanPlayer.y + dy;
    
    if (newY < 0 || newY >= sokobanMap.length || newX < 0 || newX >= sokobanMap[0].length) return;
    
    const cell = sokobanMap[newY][newX];
    
    if (cell === '#') return;
    
    if (cell === '$' || cell === '*') {
        const boxNewX = newX + dx;
        const boxNewY = newY + dy;
        
        if (boxNewY < 0 || boxNewY >= sokobanMap.length || boxNewX < 0 || boxNewX >= sokobanMap[0].length) return;
        
        const boxCell = sokobanMap[boxNewY][boxNewX];
        
        if (boxCell === '#' || boxCell === '$' || boxCell === '*') return;
        
        // 保存历史
        sokobanHistory.push({
            player: { ...sokobanPlayer },
            map: sokobanMap.map(row => [...row])
        });
        
        // 移动箱子
        sokobanMap[boxNewY][boxNewX] = boxCell === '.' ? '*' : '$';
        sokobanMap[newY][newX] = cell === '*' ? '.' : ' ';
        sokobanPlayer = { x: newX, y: newY };
        sokobanSteps++;
    } else {
        // 保存历史
        sokobanHistory.push({
            player: { ...sokobanPlayer },
            map: sokobanMap.map(row => [...row])
        });
        
        sokobanPlayer = { x: newX, y: newY };
        sokobanSteps++;
    }
    
    drawSokoban();
    updateSokobanUI();
    checkSokobanWin();
}

function checkSokobanWin() {
    for (let y = 0; y < sokobanMap.length; y++) {
        for (let x = 0; x < sokobanMap[y].length; x++) {
            if (sokobanMap[y][x] === '.') return;
        }
    }
    
    setTimeout(() => {
        alert('恭喜过关！');
        sokobanLevel++;
        initSokobanGame();
    }, 100);
}

function undoSokoban() {
    if (sokobanHistory.length === 0) return;
    
    const last = sokobanHistory.pop();
    sokobanPlayer = last.player;
    sokobanMap = last.map;
    sokobanSteps--;
    
    drawSokoban();
    updateSokobanUI();
}

function updateSokobanUI() {
    document.getElementById('sokoban-level').textContent = sokobanLevel;
    document.getElementById('sokoban-steps').textContent = sokobanSteps;
    
    let boxes = 0;
    for (let y = 0; y < sokobanMap.length; y++) {
        for (let x = 0; x < sokobanMap[y].length; x++) {
            if (sokobanMap[y][x] === '$') boxes++;
        }
    }
    document.getElementById('sokoban-boxes').textContent = boxes;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'sokoban') return;
    
    if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveSokoban(0, -1);
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveSokoban(0, 1);
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveSokoban(-1, 0);
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveSokoban(1, 0);
    }
});

document.getElementById('sokoban-restart-btn').addEventListener('click', initSokobanGame);
document.getElementById('sokoban-undo-btn').addEventListener('click', undoSokoban);


// ==================== 打砖块游戏 ====================
let breakoutCanvas, breakoutCtx;

let breakoutPaddle = { x: 250, y: 550, width: 100, height: 15, speed: 8 };
let breakoutBall = { x: 300, y: 300, radius: 8, dx: 4, dy: -4, launched: false };
let breakoutBricks = [];
let breakoutScore = 0;
let breakoutLives = 3;
let breakoutLevel = 1;
let breakoutGameOver = false;
let breakoutGameRunning = false;
let breakoutKeys = {};

function initBreakoutGame() {
    // 初始化canvas
    if (!breakoutCanvas) {
        breakoutCanvas = document.getElementById('breakout-canvas');
        breakoutCtx = breakoutCanvas.getContext('2d');
        breakoutCanvas.width = 600;
        breakoutCanvas.height = 600;
    }
    
    breakoutPaddle = { x: 250, y: 550, width: 100, height: 15, speed: 8 };
    breakoutBall = { x: 300, y: 300, radius: 8, dx: 4, dy: -4, launched: false };
    breakoutScore = 0;
    breakoutLives = 3;
    breakoutLevel = 1;
    breakoutGameOver = false;
    breakoutGameRunning = false;
    breakoutKeys = {};
    
    createBreakoutBricks();
    drawBreakout();
    updateBreakoutUI();
}

function createBreakoutBricks() {
    breakoutBricks = [];
    const rows = 5 + breakoutLevel;
    const cols = 8;
    const brickWidth = 70;
    const brickHeight = 20;
    const padding = 5;
    const offsetX = 10;
    const offsetY = 50;
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            breakoutBricks.push({
                x: offsetX + col * (brickWidth + padding),
                y: offsetY + row * (brickHeight + padding),
                width: brickWidth,
                height: brickHeight,
                hits: Math.min(row + 1, 3),
                maxHits: Math.min(row + 1, 3)
            });
        }
    }
}

function drawBreakout() {
    breakoutCtx.fillStyle = '#0f172a';
    breakoutCtx.fillRect(0, 0, breakoutCanvas.width, breakoutCanvas.height);
    
    // 绘制砖块
    breakoutBricks.forEach(brick => {
        const colors = ['#ef4444', '#f59e0b', '#10b981'];
        breakoutCtx.fillStyle = colors[brick.hits - 1] || '#64748b';
        breakoutCtx.fillRect(brick.x, brick.y, brick.width, brick.height);
        breakoutCtx.strokeStyle = '#1e293b';
        breakoutCtx.strokeRect(brick.x, brick.y, brick.width, brick.height);
    });
    
    // 绘制挡板
    breakoutCtx.fillStyle = '#3b82f6';
    breakoutCtx.fillRect(breakoutPaddle.x, breakoutPaddle.y, breakoutPaddle.width, breakoutPaddle.height);
    
    // 绘制球
    breakoutCtx.fillStyle = '#f9f6f2';
    breakoutCtx.beginPath();
    breakoutCtx.arc(breakoutBall.x, breakoutBall.y, breakoutBall.radius, 0, Math.PI * 2);
    breakoutCtx.fill();
}

function updateBreakout() {
    if (!breakoutBall.launched) {
        breakoutBall.x = breakoutPaddle.x + breakoutPaddle.width / 2;
        breakoutBall.y = breakoutPaddle.y - breakoutBall.radius;
    } else {
        breakoutBall.x += breakoutBall.dx;
        breakoutBall.y += breakoutBall.dy;
        
        // 墙壁碰撞
        if (breakoutBall.x - breakoutBall.radius < 0 || breakoutBall.x + breakoutBall.radius > breakoutCanvas.width) {
            breakoutBall.dx = -breakoutBall.dx;
        }
        if (breakoutBall.y - breakoutBall.radius < 0) {
            breakoutBall.dy = -breakoutBall.dy;
        }
        
        // 挡板碰撞
        if (breakoutBall.y + breakoutBall.radius > breakoutPaddle.y &&
            breakoutBall.x > breakoutPaddle.x &&
            breakoutBall.x < breakoutPaddle.x + breakoutPaddle.width) {
            breakoutBall.dy = -Math.abs(breakoutBall.dy);
            const hitPos = (breakoutBall.x - breakoutPaddle.x) / breakoutPaddle.width;
            breakoutBall.dx = (hitPos - 0.5) * 10;
        }
        
        // 砖块碰撞
        for (let i = breakoutBricks.length - 1; i >= 0; i--) {
            const brick = breakoutBricks[i];
            if (breakoutBall.x > brick.x && breakoutBall.x < brick.x + brick.width &&
                breakoutBall.y > brick.y && breakoutBall.y < brick.y + brick.height) {
                breakoutBall.dy = -breakoutBall.dy;
                brick.hits--;
                if (brick.hits <= 0) {
                    breakoutBricks.splice(i, 1);
                    breakoutScore += 10;
                    updateBreakoutUI();
                }
                break;
            }
        }
        
        // 球掉落
        if (breakoutBall.y - breakoutBall.radius > breakoutCanvas.height) {
            breakoutLives--;
            updateBreakoutUI();
            if (breakoutLives <= 0) {
                breakoutGameOver = true;
                breakoutGameRunning = false;
            } else {
                breakoutBall.launched = false;
                breakoutBall.x = breakoutPaddle.x + breakoutPaddle.width / 2;
                breakoutBall.y = breakoutPaddle.y - breakoutBall.radius;
                breakoutBall.dx = 4;
                breakoutBall.dy = -4;
            }
        }
        
        // 检查过关
        if (breakoutBricks.length === 0) {
            breakoutLevel++;
            breakoutBall.launched = false;
            createBreakoutBricks();
            updateBreakoutUI();
        }
    }
    
    // 移动挡板
    if (breakoutKeys['ArrowLeft'] && breakoutPaddle.x > 0) {
        breakoutPaddle.x -= breakoutPaddle.speed;
    }
    if (breakoutKeys['ArrowRight'] && breakoutPaddle.x + breakoutPaddle.width < breakoutCanvas.width) {
        breakoutPaddle.x += breakoutPaddle.speed;
    }
}

function breakoutGameLoop() {
    if (!breakoutGameRunning || currentGame !== 'breakout') return;
    
    if (breakoutGameOver) {
        breakoutCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        breakoutCtx.fillRect(0, 0, breakoutCanvas.width, breakoutCanvas.height);
        breakoutCtx.fillStyle = '#fff';
        breakoutCtx.font = 'bold 36px Arial';
        breakoutCtx.textAlign = 'center';
        breakoutCtx.fillText('游戏结束!', breakoutCanvas.width / 2, breakoutCanvas.height / 2 - 20);
        breakoutCtx.font = '24px Arial';
        breakoutCtx.fillText('得分: ' + breakoutScore, breakoutCanvas.width / 2, breakoutCanvas.height / 2 + 20);
        return;
    }
    
    updateBreakout();
    drawBreakout();
    requestAnimationFrame(breakoutGameLoop);
}

function updateBreakoutUI() {
    document.getElementById('breakout-score').textContent = breakoutScore;
    document.getElementById('breakout-lives').textContent = breakoutLives;
    document.getElementById('breakout-level').textContent = breakoutLevel;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'breakout') return;
    breakoutKeys[e.key] = true;
    
    if (e.key === ' ' && !breakoutBall.launched && breakoutGameRunning) {
        e.preventDefault();
        breakoutBall.launched = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (currentGame !== 'breakout') return;
    breakoutKeys[e.key] = false;
});

document.getElementById('breakout-start-btn').addEventListener('click', () => {
    if (!breakoutGameRunning) {
        if (breakoutGameOver) {
            initBreakoutGame();
        }
        breakoutGameRunning = true;
        breakoutGameLoop();
        document.getElementById('breakout-start-btn').innerHTML = '<span>⏸️</span> 暂停';
    } else {
        breakoutGameRunning = false;
        document.getElementById('breakout-start-btn').innerHTML = '<span>▶️</span> 继续';
    }
});


// ==================== 五子棋游戏 ====================
let gomokuCanvas, gomokuCtx;

const GOMOKU_SIZE = 15;
const GOMOKU_CELL_SIZE = 36;
const GOMOKU_OFFSET = 30;

let gomokuBoard = [];
let gomokuCurrentPlayer = 1; // 1=黑, 2=白
let gomokuHistory = [];
let gomokuBlackWins = 0;
let gomokuWhiteWins = 0;

function initGomokuGame() {
    // 初始化canvas
    if (!gomokuCanvas) {
        gomokuCanvas = document.getElementById('gomoku-canvas');
        gomokuCtx = gomokuCanvas.getContext('2d');
        gomokuCanvas.width = 600;
        gomokuCanvas.height = 600;
        
        // 添加点击事件监听器（只添加一次）
        gomokuCanvas.addEventListener('click', handleGomokuClick);
    }
    
    gomokuBoard = Array(GOMOKU_SIZE).fill().map(() => Array(GOMOKU_SIZE).fill(0));
    gomokuCurrentPlayer = 1;
    gomokuHistory = [];
    drawGomoku();
    updateGomokuUI();
}

function handleGomokuClick(e) {
    if (currentGame !== 'gomoku') return;
    
    const rect = gomokuCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const col = Math.round((x - GOMOKU_OFFSET) / GOMOKU_CELL_SIZE);
    const row = Math.round((y - GOMOKU_OFFSET) / GOMOKU_CELL_SIZE);
    
    if (row >= 0 && row < GOMOKU_SIZE && col >= 0 && col < GOMOKU_SIZE && gomokuBoard[row][col] === 0) {
        gomokuHistory.push(gomokuBoard.map(r => [...r]));
        gomokuBoard[row][col] = gomokuCurrentPlayer;
        drawGomoku();
        
        if (checkGomokuWin(row, col)) {
            setTimeout(() => {
                alert((gomokuCurrentPlayer === 1 ? '黑方' : '白方') + '获胜！');
                if (gomokuCurrentPlayer === 1) {
                    gomokuBlackWins++;
                } else {
                    gomokuWhiteWins++;
                }
                updateGomokuUI();
                initGomokuGame();
            }, 100);
        } else {
            gomokuCurrentPlayer = gomokuCurrentPlayer === 1 ? 2 : 1;
            updateGomokuUI();
        }
    }
}

function drawGomoku() {
    gomokuCtx.fillStyle = '#d4a574';
    gomokuCtx.fillRect(0, 0, gomokuCanvas.width, gomokuCanvas.height);
    
    // 绘制棋盘线
    gomokuCtx.strokeStyle = '#000';
    gomokuCtx.lineWidth = 1;
    
    for (let i = 0; i < GOMOKU_SIZE; i++) {
        gomokuCtx.beginPath();
        gomokuCtx.moveTo(GOMOKU_OFFSET, GOMOKU_OFFSET + i * GOMOKU_CELL_SIZE);
        gomokuCtx.lineTo(GOMOKU_OFFSET + (GOMOKU_SIZE - 1) * GOMOKU_CELL_SIZE, GOMOKU_OFFSET + i * GOMOKU_CELL_SIZE);
        gomokuCtx.stroke();
        
        gomokuCtx.beginPath();
        gomokuCtx.moveTo(GOMOKU_OFFSET + i * GOMOKU_CELL_SIZE, GOMOKU_OFFSET);
        gomokuCtx.lineTo(GOMOKU_OFFSET + i * GOMOKU_CELL_SIZE, GOMOKU_OFFSET + (GOMOKU_SIZE - 1) * GOMOKU_CELL_SIZE);
        gomokuCtx.stroke();
    }
    
    // 绘制星位
    const stars = [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]];
    stars.forEach(([x, y]) => {
        gomokuCtx.beginPath();
        gomokuCtx.arc(GOMOKU_OFFSET + x * GOMOKU_CELL_SIZE, GOMOKU_OFFSET + y * GOMOKU_CELL_SIZE, 4, 0, Math.PI * 2);
        gomokuCtx.fill();
    });
    
    // 绘制棋子
    for (let i = 0; i < GOMOKU_SIZE; i++) {
        for (let j = 0; j < GOMOKU_SIZE; j++) {
            if (gomokuBoard[i][j] !== 0) {
                gomokuCtx.beginPath();
                gomokuCtx.arc(
                    GOMOKU_OFFSET + j * GOMOKU_CELL_SIZE,
                    GOMOKU_OFFSET + i * GOMOKU_CELL_SIZE,
                    GOMOKU_CELL_SIZE / 2 - 2,
                    0,
                    Math.PI * 2
                );
                gomokuCtx.fillStyle = gomokuBoard[i][j] === 1 ? '#000' : '#fff';
                gomokuCtx.fill();
                gomokuCtx.strokeStyle = '#000';
                gomokuCtx.lineWidth = 1;
                gomokuCtx.stroke();
            }
        }
    }
}

function checkGomokuWin(row, col) {
    const player = gomokuBoard[row][col];
    const directions = [
        [[0, 1], [0, -1]],
        [[1, 0], [-1, 0]],
        [[1, 1], [-1, -1]],
        [[1, -1], [-1, 1]]
    ];
    
    for (const [dir1, dir2] of directions) {
        let count = 1;
        
        for (const [dx, dy] of [dir1, dir2]) {
            let x = col + dx;
            let y = row + dy;
            while (x >= 0 && x < GOMOKU_SIZE && y >= 0 && y < GOMOKU_SIZE && gomokuBoard[y][x] === player) {
                count++;
                x += dx;
                y += dy;
            }
        }
        
        if (count >= 5) return true;
    }
    
    return false;
}

function undoGomoku() {
    if (gomokuHistory.length === 0) return;
    gomokuBoard = gomokuHistory.pop();
    gomokuCurrentPlayer = gomokuCurrentPlayer === 1 ? 2 : 1;
    drawGomoku();
    updateGomokuUI();
}

function updateGomokuUI() {
    document.getElementById('gomoku-player').textContent = gomokuCurrentPlayer === 1 ? '黑方' : '白方';
    document.getElementById('gomoku-black-wins').textContent = gomokuBlackWins;
    document.getElementById('gomoku-white-wins').textContent = gomokuWhiteWins;
}

document.getElementById('gomoku-restart-btn').addEventListener('click', initGomokuGame);
document.getElementById('gomoku-undo-btn').addEventListener('click', undoGomoku);


// ==================== 飞机大战游戏 ====================
let planeCanvas, planeCtx;

let planePlane = { x: 180, y: 500, width: 50, height: 50, speed: 6 };
let planeBullets = [];
let planeEnemies = [];
let planeExplosions = [];
let planeStars = [];
let planeScore = 0;
let planeLives = 3;
let planeKills = 0;
let planeGameOver = false;
let planeGameRunning = false;
let planeKeys = {};
let planeLastShot = 0;
let planeLastEnemy = 0;

function initPlaneGame() {
    // 初始化canvas
    if (!planeCanvas) {
        planeCanvas = document.getElementById('plane-canvas');
        planeCtx = planeCanvas.getContext('2d');
        planeCanvas.width = 400;
        planeCanvas.height = 600;
        
        // 初始化星星背景
        for (let i = 0; i < 50; i++) {
            planeStars.push({
                x: Math.random() * planeCanvas.width,
                y: Math.random() * planeCanvas.height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 1 + 0.5
            });
        }
    }
    
    planePlane = { x: 175, y: 500, width: 50, height: 50, speed: 6 };
    planeBullets = [];
    planeEnemies = [];
    planeExplosions = [];
    planeScore = 0;
    planeLives = 3;
    planeKills = 0;
    planeGameOver = false;
    planeGameRunning = false;
    planeKeys = {};
    planeLastShot = 0;
    planeLastEnemy = 0;
    
    drawPlane();
    updatePlaneUI();
}

function drawPlayerPlane(x, y, width, height) {
    const ctx = planeCtx;
    
    // 飞机主体（蓝色战斗机）
    ctx.save();
    
    // 机身
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, '#60a5fa');
    gradient.addColorStop(0.5, '#3b82f6');
    gradient.addColorStop(1, '#2563eb');
    ctx.fillStyle = gradient;
    
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y);
    ctx.lineTo(x + width * 0.7, y + height * 0.3);
    ctx.lineTo(x + width * 0.6, y + height * 0.7);
    ctx.lineTo(x + width * 0.55, y + height);
    ctx.lineTo(x + width * 0.45, y + height);
    ctx.lineTo(x + width * 0.4, y + height * 0.7);
    ctx.lineTo(x + width * 0.3, y + height * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // 机翼
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(x + width * 0.3, y + height * 0.4);
    ctx.lineTo(x, y + height * 0.5);
    ctx.lineTo(x + width * 0.2, y + height * 0.6);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(x + width * 0.7, y + height * 0.4);
    ctx.lineTo(x + width, y + height * 0.5);
    ctx.lineTo(x + width * 0.8, y + height * 0.6);
    ctx.closePath();
    ctx.fill();
    
    // 驾驶舱
    ctx.fillStyle = '#1e40af';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height * 0.35, width * 0.12, 0, Math.PI * 2);
    ctx.fill();
    
    // 引擎光效
    const engineGlow = ctx.createRadialGradient(
        x + width / 2, y + height,
        0,
        x + width / 2, y + height,
        width * 0.3
    );
    engineGlow.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
    engineGlow.addColorStop(0.5, 'rgba(239, 68, 68, 0.4)');
    engineGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = engineGlow;
    ctx.fillRect(x + width * 0.35, y + height * 0.9, width * 0.3, height * 0.2);
    
    ctx.restore();
}

function drawEnemyPlane(x, y, width, height) {
    const ctx = planeCtx;
    
    ctx.save();
    
    // 敌机主体（红色）
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, '#dc2626');
    gradient.addColorStop(0.5, '#ef4444');
    gradient.addColorStop(1, '#f87171');
    ctx.fillStyle = gradient;
    
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y + height);
    ctx.lineTo(x + width * 0.7, y + height * 0.7);
    ctx.lineTo(x + width * 0.6, y + height * 0.3);
    ctx.lineTo(x + width * 0.55, y);
    ctx.lineTo(x + width * 0.45, y);
    ctx.lineTo(x + width * 0.4, y + height * 0.3);
    ctx.lineTo(x + width * 0.3, y + height * 0.7);
    ctx.closePath();
    ctx.fill();
    
    // 机翼
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.moveTo(x + width * 0.3, y + height * 0.6);
    ctx.lineTo(x, y + height * 0.5);
    ctx.lineTo(x + width * 0.2, y + height * 0.4);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(x + width * 0.7, y + height * 0.6);
    ctx.lineTo(x + width, y + height * 0.5);
    ctx.lineTo(x + width * 0.8, y + height * 0.4);
    ctx.closePath();
    ctx.fill();
    
    // 标记
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height * 0.65, width * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawBullet(x, y, width, height) {
    const ctx = planeCtx;
    
    // 子弹光效
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, '#fef3c7');
    gradient.addColorStop(0.3, '#fbbf24');
    gradient.addColorStop(1, '#f59e0b');
    ctx.fillStyle = gradient;
    
    // 子弹主体
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y);
    ctx.lineTo(x + width, y + height * 0.7);
    ctx.lineTo(x + width / 2, y + height);
    ctx.lineTo(x, y + height * 0.7);
    ctx.closePath();
    ctx.fill();
    
    // 光晕
    const glow = ctx.createRadialGradient(x + width / 2, y + height / 2, 0, x + width / 2, y + height / 2, width);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - width, y - width, width * 3, height + width * 2);
}

function drawExplosion(explosion) {
    const ctx = planeCtx;
    const progress = explosion.frame / explosion.maxFrames;
    const size = explosion.size * (1 + progress * 2);
    const alpha = 1 - progress;
    
    // 外圈
    const outerGradient = ctx.createRadialGradient(
        explosion.x, explosion.y, 0,
        explosion.x, explosion.y, size
    );
    outerGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    outerGradient.addColorStop(0.3, `rgba(251, 191, 36, ${alpha * 0.8})`);
    outerGradient.addColorStop(0.6, `rgba(239, 68, 68, ${alpha * 0.6})`);
    outerGradient.addColorStop(1, `rgba(239, 68, 68, 0)`);
    
    ctx.fillStyle = outerGradient;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, size, 0, Math.PI * 2);
    ctx.fill();
    
    // 内圈
    const innerGradient = ctx.createRadialGradient(
        explosion.x, explosion.y, 0,
        explosion.x, explosion.y, size * 0.5
    );
    innerGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    innerGradient.addColorStop(0.5, `rgba(251, 191, 36, ${alpha * 0.8})`);
    innerGradient.addColorStop(1, `rgba(251, 191, 36, 0)`);
    
    ctx.fillStyle = innerGradient;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawPlane() {
    // 背景渐变
    const gradient = planeCtx.createLinearGradient(0, 0, 0, planeCanvas.height);
    gradient.addColorStop(0, '#0f172a');
    gradient.addColorStop(0.5, '#1e293b');
    gradient.addColorStop(1, '#334155');
    planeCtx.fillStyle = gradient;
    planeCtx.fillRect(0, 0, planeCanvas.width, planeCanvas.height);
    
    // 绘制星星
    planeCtx.fillStyle = '#ffffff';
    planeStars.forEach(star => {
        planeCtx.globalAlpha = 0.5 + Math.random() * 0.5;
        planeCtx.beginPath();
        planeCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        planeCtx.fill();
        
        // 移动星星
        star.y += star.speed;
        if (star.y > planeCanvas.height) {
            star.y = 0;
            star.x = Math.random() * planeCanvas.width;
        }
    });
    planeCtx.globalAlpha = 1;
    
    // 绘制爆炸效果
    planeExplosions.forEach(explosion => {
        drawExplosion(explosion);
        explosion.frame++;
    });
    planeExplosions = planeExplosions.filter(e => e.frame < e.maxFrames);
    
    // 绘制子弹
    planeBullets.forEach(bullet => {
        drawBullet(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    // 绘制敌机
    planeEnemies.forEach(enemy => {
        drawEnemyPlane(enemy.x, enemy.y, enemy.width, enemy.height);
    });
    
    // 绘制玩家飞机
    drawPlayerPlane(planePlane.x, planePlane.y, planePlane.width, planePlane.height);
}

function updatePlane(timestamp) {
    // 移动玩家
    if (planeKeys['ArrowLeft'] && planePlane.x > 0) {
        planePlane.x -= planePlane.speed;
    }
    if (planeKeys['ArrowRight'] && planePlane.x + planePlane.width < planeCanvas.width) {
        planePlane.x += planePlane.speed;
    }
    if (planeKeys['ArrowUp'] && planePlane.y > planeCanvas.height / 2) {
        planePlane.y -= planePlane.speed;
    }
    if (planeKeys['ArrowDown'] && planePlane.y + planePlane.height < planeCanvas.height) {
        planePlane.y += planePlane.speed;
    }
    
    // 发射子弹
    if (planeKeys[' '] && timestamp - planeLastShot > 200) {
        // 双管子弹
        planeBullets.push({
            x: planePlane.x + planePlane.width * 0.3 - 2,
            y: planePlane.y,
            width: 4,
            height: 12,
            speed: 10
        });
        planeBullets.push({
            x: planePlane.x + planePlane.width * 0.7 - 2,
            y: planePlane.y,
            width: 4,
            height: 12,
            speed: 10
        });
        planeLastShot = timestamp;
    }
    
    // 生成敌机
    if (timestamp - planeLastEnemy > 1000) {
        planeEnemies.push({
            x: Math.random() * (planeCanvas.width - 40),
            y: -40,
            width: 40,
            height: 40,
            speed: 2 + Math.random() * 2
        });
        planeLastEnemy = timestamp;
    }
    
    // 移动子弹
    planeBullets = planeBullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y > -bullet.height;
    });
    
    // 移动敌机
    planeEnemies = planeEnemies.filter(enemy => {
        enemy.y += enemy.speed;
        
        // 检查与玩家碰撞
        if (enemy.x < planePlane.x + planePlane.width &&
            enemy.x + enemy.width > planePlane.x &&
            enemy.y < planePlane.y + planePlane.height &&
            enemy.y + enemy.height > planePlane.y) {
            // 添加爆炸效果
            planeExplosions.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                size: 20,
                frame: 0,
                maxFrames: 20
            });
            planeLives--;
            updatePlaneUI();
            if (planeLives <= 0) {
                planeGameOver = true;
                planeGameRunning = false;
            }
            return false;
        }
        
        return enemy.y < planeCanvas.height + enemy.height;
    });
    
    // 检查子弹击中敌机
    for (let i = planeBullets.length - 1; i >= 0; i--) {
        const bullet = planeBullets[i];
        for (let j = planeEnemies.length - 1; j >= 0; j--) {
            const enemy = planeEnemies[j];
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                // 添加爆炸效果
                planeExplosions.push({
                    x: enemy.x + enemy.width / 2,
                    y: enemy.y + enemy.height / 2,
                    size: 15,
                    frame: 0,
                    maxFrames: 15
                });
                planeBullets.splice(i, 1);
                planeEnemies.splice(j, 1);
                planeScore += 10;
                planeKills++;
                updatePlaneUI();
                break;
            }
        }
    }
}

function planeGameLoop(timestamp) {
    if (!planeGameRunning || currentGame !== 'plane') return;
    
    if (planeGameOver) {
        planeCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        planeCtx.fillRect(0, 0, planeCanvas.width, planeCanvas.height);
        planeCtx.fillStyle = '#fff';
        planeCtx.font = 'bold 36px Arial';
        planeCtx.textAlign = 'center';
        planeCtx.fillText('游戏结束!', planeCanvas.width / 2, planeCanvas.height / 2 - 20);
        planeCtx.font = '24px Arial';
        planeCtx.fillText('得分: ' + planeScore, planeCanvas.width / 2, planeCanvas.height / 2 + 20);
        return;
    }
    
    updatePlane(timestamp);
    drawPlane();
    requestAnimationFrame(planeGameLoop);
}

function updatePlaneUI() {
    document.getElementById('plane-score').textContent = planeScore;
    document.getElementById('plane-lives').textContent = planeLives;
    document.getElementById('plane-kills').textContent = planeKills;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'plane') return;
    planeKeys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    if (currentGame !== 'plane') return;
    planeKeys[e.key] = false;
});

document.getElementById('plane-start-btn').addEventListener('click', () => {
    if (!planeGameRunning) {
        if (planeGameOver) {
            initPlaneGame();
        }
        planeGameRunning = true;
        planeGameLoop(0);
        document.getElementById('plane-start-btn').innerHTML = '<span>⏸️</span> 暂停';
    } else {
        planeGameRunning = false;
        document.getElementById('plane-start-btn').innerHTML = '<span>▶️</span> 继续';
    }
});


// ==================== 接水果游戏 ====================
let catchCanvas, catchCtx;

let catchBasket = { x: 200, y: 550, width: 80, height: 20, speed: 8 };
let catchFruits = [];
let catchScore = 0;
let catchLives = 3;
let catchTimer = 0;
let catchTimerInterval = null;
let catchGameOver = false;
let catchGameRunning = false;
let catchKeys = {};
let catchLastFruit = 0;

const GOOD_FRUITS = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒'];
const BAD_FRUITS = ['💣', '☠️'];

function initCatchGame() {
    // 初始化canvas
    if (!catchCanvas) {
        catchCanvas = document.getElementById('catch-canvas');
        catchCtx = catchCanvas.getContext('2d');
        catchCanvas.width = 500;
        catchCanvas.height = 600;
    }
    
    catchBasket = { x: 200, y: 550, width: 80, height: 20, speed: 8 };
    catchFruits = [];
    catchScore = 0;
    catchLives = 3;
    catchTimer = 0;
    catchGameOver = false;
    catchGameRunning = false;
    catchKeys = {};
    catchLastFruit = 0;
    
    if (catchTimerInterval) clearInterval(catchTimerInterval);
    
    drawCatch();
    updateCatchUI();
}

function drawCatch() {
    // 背景
    const gradient = catchCtx.createLinearGradient(0, 0, 0, catchCanvas.height);
    gradient.addColorStop(0, '#dbeafe');
    gradient.addColorStop(1, '#bfdbfe');
    catchCtx.fillStyle = gradient;
    catchCtx.fillRect(0, 0, catchCanvas.width, catchCanvas.height);
    
    // 篮子
    catchCtx.fillStyle = '#92400e';
    catchCtx.fillRect(catchBasket.x, catchBasket.y, catchBasket.width, catchBasket.height);
    catchCtx.fillStyle = '#b45309';
    catchCtx.fillRect(catchBasket.x, catchBasket.y, catchBasket.width, 5);
    
    // 水果
    catchCtx.font = '32px Arial';
    catchCtx.textAlign = 'center';
    catchFruits.forEach(fruit => {
        catchCtx.fillText(fruit.emoji, fruit.x, fruit.y);
    });
}

function updateCatch(timestamp) {
    // 移动篮子
    if (catchKeys['ArrowLeft'] && catchBasket.x > 0) {
        catchBasket.x -= catchBasket.speed;
    }
    if (catchKeys['ArrowRight'] && catchBasket.x + catchBasket.width < catchCanvas.width) {
        catchBasket.x += catchBasket.speed;
    }
    
    // 生成水果
    if (timestamp - catchLastFruit > 800) {
        const isGood = Math.random() > 0.2;
        const fruits = isGood ? GOOD_FRUITS : BAD_FRUITS;
        catchFruits.push({
            x: Math.random() * (catchCanvas.width - 40) + 20,
            y: 0,
            speed: 2 + Math.random() * 2,
            emoji: fruits[Math.floor(Math.random() * fruits.length)],
            isGood: isGood
        });
        catchLastFruit = timestamp;
    }
    
    // 移动水果
    catchFruits = catchFruits.filter(fruit => {
        fruit.y += fruit.speed;
        
        // 检查是否接住
        if (fruit.y > catchBasket.y && fruit.y < catchBasket.y + catchBasket.height &&
            fruit.x > catchBasket.x && fruit.x < catchBasket.x + catchBasket.width) {
            if (fruit.isGood) {
                catchScore += 10;
            } else {
                catchLives--;
                if (catchLives <= 0) {
                    catchGameOver = true;
                    catchGameRunning = false;
                    clearInterval(catchTimerInterval);
                }
            }
            updateCatchUI();
            return false;
        }
        
        // 检查是否掉落
        if (fruit.y > catchCanvas.height) {
            if (fruit.isGood) {
                catchLives--;
                if (catchLives <= 0) {
                    catchGameOver = true;
                    catchGameRunning = false;
                    clearInterval(catchTimerInterval);
                }
                updateCatchUI();
            }
            return false;
        }
        
        return true;
    });
}

function catchGameLoop(timestamp) {
    if (!catchGameRunning || currentGame !== 'catch') return;
    
    if (catchGameOver) {
        catchCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        catchCtx.fillRect(0, 0, catchCanvas.width, catchCanvas.height);
        catchCtx.fillStyle = '#fff';
        catchCtx.font = 'bold 36px Arial';
        catchCtx.textAlign = 'center';
        catchCtx.fillText('游戏结束!', catchCanvas.width / 2, catchCanvas.height / 2 - 20);
        catchCtx.font = '24px Arial';
        catchCtx.fillText('得分: ' + catchScore, catchCanvas.width / 2, catchCanvas.height / 2 + 20);
        return;
    }
    
    updateCatch(timestamp);
    drawCatch();
    requestAnimationFrame(catchGameLoop);
}

function updateCatchUI() {
    document.getElementById('catch-score').textContent = catchScore;
    document.getElementById('catch-lives').textContent = catchLives;
    document.getElementById('catch-timer').textContent = catchTimer;
}

window.addEventListener('keydown', (e) => {
    if (currentGame !== 'catch') return;
    catchKeys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    if (currentGame !== 'catch') return;
    catchKeys[e.key] = false;
});

document.getElementById('catch-start-btn').addEventListener('click', () => {
    if (!catchGameRunning) {
        if (catchGameOver) {
            initCatchGame();
        }
        catchGameRunning = true;
        catchTimerInterval = setInterval(() => {
            catchTimer++;
            updateCatchUI();
        }, 1000);
        catchGameLoop(0);
        document.getElementById('catch-start-btn').innerHTML = '<span>⏸️</span> 暂停';
    } else {
        catchGameRunning = false;
        clearInterval(catchTimerInterval);
        document.getElementById('catch-start-btn').innerHTML = '<span>▶️</span> 继续';
    }
});


// ==================== 消消乐游戏 ====================
const CRUSH_ROWS = 8;
const CRUSH_COLS = 8;
// 使用精美的emoji - 宝石和糖果主题
const CRUSH_GEMS = ['💎', '⭐', '❤️', '🍀', '🌙', '🍓'];
const CRUSH_COLORS = ['gem-diamond', 'gem-star', 'gem-heart', 'gem-clover', 'gem-moon', 'gem-berry'];

let crushBoard = [];
let crushSelected = null;
let crushScore = 0;
let crushMoves = 30;
let crushTarget = 1000;
let crushLevel = 1;
let crushAnimating = false;
let crushCombo = 0;

function initCrushGame() {
    crushBoard = [];
    crushSelected = null;
    crushScore = 0;
    crushMoves = 30;
    crushTarget = 1000;
    crushLevel = 1;
    crushAnimating = false;
    crushCombo = 0;
    
    // 创建初始棋盘，确保没有初始匹配
    do {
        crushBoard = createCrushBoard();
    } while (hasMatches());
    
    renderCrushBoard();
    updateCrushUI();
}

function createCrushBoard() {
    const board = [];
    for (let row = 0; row < CRUSH_ROWS; row++) {
        board[row] = [];
        for (let col = 0; col < CRUSH_COLS; col++) {
            const gemIndex = Math.floor(Math.random() * CRUSH_GEMS.length);
            board[row][col] = {
                gem: CRUSH_GEMS[gemIndex],
                color: CRUSH_COLORS[gemIndex],
                row: row,
                col: col
            };
        }
    }
    return board;
}

function renderCrushBoard() {
    const boardElement = document.getElementById('crush-board');
    boardElement.innerHTML = '';
    
    for (let row = 0; row < CRUSH_ROWS; row++) {
        for (let col = 0; col < CRUSH_COLS; col++) {
            const gem = crushBoard[row][col];
            const gemElement = document.createElement('div');
            gemElement.className = `crush-gem ${gem.color}`;
            gemElement.textContent = gem.gem;
            gemElement.dataset.row = row;
            gemElement.dataset.col = col;
            
            if (crushSelected && crushSelected.row === row && crushSelected.col === col) {
                gemElement.classList.add('selected');
            }
            
            gemElement.addEventListener('click', () => handleCrushClick(row, col));
            boardElement.appendChild(gemElement);
        }
    }
}

function handleCrushClick(row, col) {
    if (crushAnimating || crushMoves <= 0) return;
    
    if (!crushSelected) {
        crushSelected = { row, col };
        renderCrushBoard();
    } else {
        // 检查是否是相邻的格子
        const rowDiff = Math.abs(crushSelected.row - row);
        const colDiff = Math.abs(crushSelected.col - col);
        
        if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)) {
            // 交换宝石
            swapGems(crushSelected.row, crushSelected.col, row, col);
            crushSelected = null;
        } else {
            // 选择新的宝石
            crushSelected = { row, col };
            renderCrushBoard();
        }
    }
}

function swapGems(row1, col1, row2, col2) {
    crushAnimating = true;
    
    // 交换
    const temp = crushBoard[row1][col1];
    crushBoard[row1][col1] = crushBoard[row2][col2];
    crushBoard[row2][col2] = temp;
    
    // 更新位置
    crushBoard[row1][col1].row = row1;
    crushBoard[row1][col1].col = col1;
    crushBoard[row2][col2].row = row2;
    crushBoard[row2][col2].col = col2;
    
    renderCrushBoard();
    
    setTimeout(() => {
        if (hasMatches()) {
            crushMoves--;
            updateCrushUI();
            processMatches();
        } else {
            // 没有匹配，交换回来
            const temp = crushBoard[row1][col1];
            crushBoard[row1][col1] = crushBoard[row2][col2];
            crushBoard[row2][col2] = temp;
            
            crushBoard[row1][col1].row = row1;
            crushBoard[row1][col1].col = col1;
            crushBoard[row2][col2].row = row2;
            crushBoard[row2][col2].col = col2;
            
            renderCrushBoard();
            crushAnimating = false;
        }
    }, 200);
}

function hasMatches() {
    // 检查横向匹配
    for (let row = 0; row < CRUSH_ROWS; row++) {
        for (let col = 0; col < CRUSH_COLS - 2; col++) {
            if (crushBoard[row][col].gem === crushBoard[row][col + 1].gem &&
                crushBoard[row][col].gem === crushBoard[row][col + 2].gem) {
                return true;
            }
        }
    }
    
    // 检查纵向匹配
    for (let col = 0; col < CRUSH_COLS; col++) {
        for (let row = 0; row < CRUSH_ROWS - 2; row++) {
            if (crushBoard[row][col].gem === crushBoard[row + 1][col].gem &&
                crushBoard[row][col].gem === crushBoard[row + 2][col].gem) {
                return true;
            }
        }
    }
    
    return false;
}

function getMatches() {
    const matches = [];
    
    // 检查横向匹配
    for (let row = 0; row < CRUSH_ROWS; row++) {
        for (let col = 0; col < CRUSH_COLS - 2; col++) {
            if (crushBoard[row][col].gem === crushBoard[row][col + 1].gem &&
                crushBoard[row][col].gem === crushBoard[row][col + 2].gem) {
                const match = [{ row, col }];
                let c = col + 1;
                while (c < CRUSH_COLS && crushBoard[row][c].gem === crushBoard[row][col].gem) {
                    match.push({ row, col: c });
                    c++;
                }
                matches.push(match);
                col = c - 1;
            }
        }
    }
    
    // 检查纵向匹配
    for (let col = 0; col < CRUSH_COLS; col++) {
        for (let row = 0; row < CRUSH_ROWS - 2; row++) {
            if (crushBoard[row][col].gem === crushBoard[row + 1][col].gem &&
                crushBoard[row][col].gem === crushBoard[row + 2][col].gem) {
                const match = [{ row, col }];
                let r = row + 1;
                while (r < CRUSH_ROWS && crushBoard[r][col].gem === crushBoard[row][col].gem) {
                    match.push({ row: r, col });
                    r++;
                }
                matches.push(match);
                row = r - 1;
            }
        }
    }
    
    return matches;
}

function processMatches() {
    const matches = getMatches();
    
    if (matches.length === 0) {
        crushAnimating = false;
        crushCombo = 0;
        checkGameOver();
        return;
    }
    
    crushCombo++;
    
    // 标记匹配的宝石
    const matchedCells = new Set();
    matches.forEach(match => {
        match.forEach(cell => {
            matchedCells.add(`${cell.row},${cell.col}`);
        });
    });
    
    // 添加匹配动画
    matchedCells.forEach(key => {
        const [row, col] = key.split(',').map(Number);
        const element = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (element) {
            element.classList.add('matching');
        }
    });
    
    // 计算得分（连击加成）
    const baseScore = matchedCells.size * 10;
    const comboBonus = crushCombo > 1 ? (crushCombo - 1) * 20 : 0;
    crushScore += baseScore + comboBonus;
    
    // 显示连击提示
    if (crushCombo > 1) {
        showComboText(crushCombo);
    }
    
    updateCrushUI();
    
    setTimeout(() => {
        // 移除匹配的宝石
        matchedCells.forEach(key => {
            const [row, col] = key.split(',').map(Number);
            crushBoard[row][col] = null;
        });
        
        // 下落
        dropGems();
        
        setTimeout(() => {
            // 填充新宝石
            fillBoard();
            renderCrushBoard();
            
            setTimeout(() => {
                // 检查是否还有匹配
                if (hasMatches()) {
                    processMatches();
                } else {
                    crushAnimating = false;
                    crushCombo = 0;
                    checkGameOver();
                }
            }, 300);
        }, 300);
    }, 400);
}

function dropGems() {
    for (let col = 0; col < CRUSH_COLS; col++) {
        let emptyRow = CRUSH_ROWS - 1;
        for (let row = CRUSH_ROWS - 1; row >= 0; row--) {
            if (crushBoard[row][col] !== null) {
                if (row !== emptyRow) {
                    crushBoard[emptyRow][col] = crushBoard[row][col];
                    crushBoard[emptyRow][col].row = emptyRow;
                    crushBoard[row][col] = null;
                }
                emptyRow--;
            }
        }
    }
}

function fillBoard() {
    for (let col = 0; col < CRUSH_COLS; col++) {
        for (let row = 0; row < CRUSH_ROWS; row++) {
            if (crushBoard[row][col] === null) {
                const gemIndex = Math.floor(Math.random() * CRUSH_GEMS.length);
                crushBoard[row][col] = {
                    gem: CRUSH_GEMS[gemIndex],
                    color: CRUSH_COLORS[gemIndex],
                    row: row,
                    col: col
                };
            }
        }
    }
}

function checkGameOver() {
    if (crushScore >= crushTarget) {
        setTimeout(() => {
            const message = `🎉 恭喜过关！\n\n得分: ${crushScore}\n目标: ${crushTarget}\n剩余步数: ${crushMoves}\n\n进入下一关！`;
            alert(message);
            crushLevel++;
            crushTarget += 500;
            crushMoves = 30;
            crushScore = 0;
            crushCombo = 0;
            initCrushGame();
        }, 100);
    } else if (crushMoves <= 0) {
        setTimeout(() => {
            const message = `😢 游戏结束！\n\n最终得分: ${crushScore}\n目标分数: ${crushTarget}\n差距: ${crushTarget - crushScore}`;
            alert(message);
        }, 100);
    }
}

function showComboText(combo) {
    const boardElement = document.getElementById('crush-board');
    const comboText = document.createElement('div');
    comboText.className = 'combo-text';
    
    // 根据连击数显示不同的文字和颜色
    let text = '';
    let color = '';
    if (combo === 2) {
        text = 'GOOD';
        color = '#4dabf7';
    } else if (combo === 3) {
        text = 'GREAT';
        color = '#be4bdb';
    } else if (combo === 4) {
        text = 'EXCELLENT';
        color = '#fab005';
    } else if (combo >= 5) {
        text = 'PERFECT';
        color = '#ff6b6b';
    }
    
    comboText.innerHTML = `<div style="font-size: 52px; font-weight: 900; margin-bottom: 8px;">${combo}x</div><div style="font-size: 32px; font-weight: 700;">${text}</div>`;
    comboText.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-weight: 900;
        color: ${color};
        text-shadow: 
            3px 3px 0 #fff,
            -3px -3px 0 #fff,
            3px -3px 0 #fff,
            -3px 3px 0 #fff,
            0 0 20px rgba(255, 255, 255, 0.8),
            0 0 40px ${color}99;
        animation: comboAnimation 1.2s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        pointer-events: none;
        z-index: 1000;
        font-family: 'Arial Black', 'Microsoft YaHei', sans-serif;
        text-align: center;
        line-height: 1.1;
        letter-spacing: 2px;
    `;
    
    boardElement.parentElement.style.position = 'relative';
    boardElement.parentElement.appendChild(comboText);
    
    setTimeout(() => {
        comboText.remove();
    }, 1200);
}

function giveCrushHint() {
    if (crushAnimating) return;
    
    // 查找可能的移动
    for (let row = 0; row < CRUSH_ROWS; row++) {
        for (let col = 0; col < CRUSH_COLS; col++) {
            // 尝试向右交换
            if (col < CRUSH_COLS - 1) {
                swapForCheck(row, col, row, col + 1);
                if (hasMatches()) {
                    swapForCheck(row, col, row, col + 1); // 交换回来
                    highlightHint(row, col, row, col + 1);
                    return;
                }
                swapForCheck(row, col, row, col + 1); // 交换回来
            }
            
            // 尝试向下交换
            if (row < CRUSH_ROWS - 1) {
                swapForCheck(row, col, row + 1, col);
                if (hasMatches()) {
                    swapForCheck(row, col, row + 1, col); // 交换回来
                    highlightHint(row, col, row + 1, col);
                    return;
                }
                swapForCheck(row, col, row + 1, col); // 交换回来
            }
        }
    }
    
    alert('没有可用的移动！');
}

function swapForCheck(row1, col1, row2, col2) {
    const temp = crushBoard[row1][col1];
    crushBoard[row1][col1] = crushBoard[row2][col2];
    crushBoard[row2][col2] = temp;
}

function highlightHint(row1, col1, row2, col2) {
    const element1 = document.querySelector(`[data-row="${row1}"][data-col="${col1}"]`);
    const element2 = document.querySelector(`[data-row="${row2}"][data-col="${col2}"]`);
    
    if (element1 && element2) {
        element1.classList.add('hint');
        element2.classList.add('hint');
        
        setTimeout(() => {
            element1.classList.remove('hint');
            element2.classList.remove('hint');
        }, 2000);
    }
}

function updateCrushUI() {
    document.getElementById('crush-score').textContent = crushScore;
    document.getElementById('crush-target').textContent = crushTarget;
    document.getElementById('crush-moves').textContent = crushMoves;
}

document.getElementById('crush-restart-btn').addEventListener('click', initCrushGame);
document.getElementById('crush-hint-btn').addEventListener('click', giveCrushHint);


// ==================== 切水果游戏 ====================
let sliceCanvas, sliceCtx;
let sliceScore = 0;
let sliceLives = 3;
let sliceCombo = 0;
let sliceFruits = [];
let sliceGameRunning = false;
let sliceMouseTrail = [];
let sliceAnimationId = null;

const FRUIT_EMOJIS = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🥝'];
const BOMB_EMOJI = '💣';

function initFruitSliceGame() {
    sliceCanvas = document.getElementById('fruit-slice-canvas');
    sliceCtx = sliceCanvas.getContext('2d');
    
    sliceScore = 0;
    sliceLives = 3;
    sliceCombo = 0;
    sliceFruits = [];
    sliceGameRunning = false;
    sliceMouseTrail = [];
    
    updateSliceUI();
    drawSliceGame();
    
    // 鼠标事件
    sliceCanvas.addEventListener('mousemove', handleSliceMouseMove);
    sliceCanvas.addEventListener('mousedown', handleSliceMouseDown);
}

function startSliceGame() {
    if (sliceGameRunning) return;
    
    sliceGameRunning = true;
    sliceScore = 0;
    sliceLives = 3;
    sliceCombo = 0;
    sliceFruits = [];
    updateSliceUI();
    
    sliceGameLoop();
}

function sliceGameLoop() {
    if (!sliceGameRunning) return;
    
    // 随机生成水果
    if (Math.random() < 0.03) {
        spawnFruit();
    }
    
    // 更新水果位置
    sliceFruits = sliceFruits.filter(fruit => {
        fruit.y += fruit.vy;
        fruit.vy += 0.5; // 重力
        fruit.x += fruit.vx;
        fruit.rotation += fruit.rotationSpeed;
        
        // 检查是否掉出屏幕
        if (fruit.y > sliceCanvas.height + 50) {
            if (!fruit.isBomb && !fruit.sliced) {
                sliceLives--;
                sliceCombo = 0;
                updateSliceUI();
                
                if (sliceLives <= 0) {
                    endSliceGame();
                }
            }
            return false;
        }
        
        return true;
    });
    
    // 更新鼠标轨迹
    sliceMouseTrail = sliceMouseTrail.filter(point => {
        point.life--;
        return point.life > 0;
    });
    
    drawSliceGame();
    sliceAnimationId = requestAnimationFrame(sliceGameLoop);
}

function spawnFruit() {
    const isBomb = Math.random() < 0.15;
    const fruit = {
        x: Math.random() * (sliceCanvas.width - 100) + 50,
        y: sliceCanvas.height + 30,
        vx: (Math.random() - 0.5) * 4,
        vy: -(Math.random() * 8 + 12),
        emoji: isBomb ? BOMB_EMOJI : FRUIT_EMOJIS[Math.floor(Math.random() * FRUIT_EMOJIS.length)],
        isBomb: isBomb,
        sliced: false,
        rotation: 0,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        size: 40
    };
    sliceFruits.push(fruit);
}

function handleSliceMouseMove(e) {
    if (!sliceGameRunning) return;
    
    const rect = sliceCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    sliceMouseTrail.push({ x, y, life: 10 });
    
    // 限制轨迹长度
    if (sliceMouseTrail.length > 20) {
        sliceMouseTrail.shift();
    }
    
    // 检测切中水果
    sliceFruits.forEach(fruit => {
        if (fruit.sliced) return;
        
        const dist = Math.sqrt((x - fruit.x) ** 2 + (y - fruit.y) ** 2);
        if (dist < fruit.size) {
            fruit.sliced = true;
            
            if (fruit.isBomb) {
                // 切到炸弹
                sliceLives = 0;
                endSliceGame();
            } else {
                // 切到水果
                sliceCombo++;
                sliceScore += 10 * sliceCombo;
                updateSliceUI();
            }
        }
    });
}

function handleSliceMouseDown(e) {
    if (!sliceGameRunning) {
        startSliceGame();
    }
}

function drawSliceGame() {
    // 清空画布
    sliceCtx.clearRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    
    // 绘制鼠标轨迹
    if (sliceMouseTrail.length > 1) {
        sliceCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        sliceCtx.lineWidth = 3;
        sliceCtx.lineCap = 'round';
        sliceCtx.lineJoin = 'round';
        
        sliceCtx.beginPath();
        sliceCtx.moveTo(sliceMouseTrail[0].x, sliceMouseTrail[0].y);
        
        for (let i = 1; i < sliceMouseTrail.length; i++) {
            const alpha = sliceMouseTrail[i].life / 10;
            sliceCtx.globalAlpha = alpha;
            sliceCtx.lineTo(sliceMouseTrail[i].x, sliceMouseTrail[i].y);
        }
        
        sliceCtx.stroke();
        sliceCtx.globalAlpha = 1;
    }
    
    // 绘制水果
    sliceFruits.forEach(fruit => {
        sliceCtx.save();
        sliceCtx.translate(fruit.x, fruit.y);
        sliceCtx.rotate(fruit.rotation);
        sliceCtx.font = `${fruit.size}px Arial`;
        sliceCtx.textAlign = 'center';
        sliceCtx.textBaseline = 'middle';
        
        if (fruit.sliced && !fruit.isBomb) {
            // 切开效果
            sliceCtx.globalAlpha = 0.5;
            sliceCtx.fillText(fruit.emoji, -10, -10);
            sliceCtx.fillText(fruit.emoji, 10, 10);
        } else {
            sliceCtx.fillText(fruit.emoji, 0, 0);
        }
        
        sliceCtx.restore();
    });
    
    // 绘制提示文字
    if (!sliceGameRunning) {
        sliceCtx.font = '24px Arial';
        sliceCtx.fillStyle = '#fff';
        sliceCtx.textAlign = 'center';
        sliceCtx.fillText('点击开始游戏', sliceCanvas.width / 2, sliceCanvas.height / 2);
    }
}

function endSliceGame() {
    sliceGameRunning = false;
    if (sliceAnimationId) {
        cancelAnimationFrame(sliceAnimationId);
    }
    
    setTimeout(() => {
        alert(`游戏结束！\n得分: ${sliceScore}\n最高连击: ${sliceCombo}`);
    }, 100);
}

function updateSliceUI() {
    document.getElementById('slice-score').textContent = sliceScore;
    document.getElementById('slice-lives').textContent = sliceLives;
    document.getElementById('slice-combo').textContent = sliceCombo;
}

document.getElementById('slice-start-btn').addEventListener('click', startSliceGame);
document.getElementById('slice-restart-btn').addEventListener('click', () => {
    if (sliceAnimationId) {
        cancelAnimationFrame(sliceAnimationId);
    }
    initFruitSliceGame();
    startSliceGame();
});


// ==================== 数独游戏 ====================
let sudokuBoard = [];
let sudokuSolution = [];
let sudokuSelected = null;
let sudokuTime = 0;
let sudokuTimer = null;
let sudokuDifficulty = 'easy';

function initSudokuGame(difficulty = 'easy') {
    sudokuDifficulty = difficulty;
    sudokuTime = 0;
    sudokuSelected = null;
    
    if (sudokuTimer) {
        clearInterval(sudokuTimer);
    }
    
    // 生成数独
    generateSudoku(difficulty);
    renderSudokuBoard();
    updateSudokuUI();
    
    // 启动计时器
    sudokuTimer = setInterval(() => {
        sudokuTime++;
        updateSudokuTime();
    }, 1000);
}

function generateSudoku(difficulty) {
    // 生成完整的数独解
    sudokuSolution = generateCompleteSudoku();
    
    // 根据难度挖空
    const emptyCells = {
        'easy': 30,
        'medium': 45,
        'hard': 55
    };
    
    sudokuBoard = JSON.parse(JSON.stringify(sudokuSolution));
    
    let removed = 0;
    const target = emptyCells[difficulty];
    
    while (removed < target) {
        const row = Math.floor(Math.random() * 9);
        const col = Math.floor(Math.random() * 9);
        
        if (sudokuBoard[row][col] !== 0) {
            sudokuBoard[row][col] = 0;
            removed++;
        }
    }
}

function generateCompleteSudoku() {
    const board = Array(9).fill().map(() => Array(9).fill(0));
    fillSudoku(board);
    return board;
}

function fillSudoku(board) {
    const empty = findEmpty(board);
    if (!empty) return true;
    
    const [row, col] = empty;
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    
    for (const num of numbers) {
        if (isValidSudoku(board, row, col, num)) {
            board[row][col] = num;
            
            if (fillSudoku(board)) {
                return true;
            }
            
            board[row][col] = 0;
        }
    }
    
    return false;
}

function findEmpty(board) {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] === 0) {
                return [i, j];
            }
        }
    }
    return null;
}

function isValidSudoku(board, row, col, num) {
    // 检查行
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false;
    }
    
    // 检查列
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) return false;
    }
    
    // 检查3x3宫
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[startRow + i][startCol + j] === num) return false;
        }
    }
    
    return true;
}

function renderSudokuBoard() {
    const boardElement = document.getElementById('sudoku-board');
    boardElement.innerHTML = '';
    
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'sudoku-cell';
            
            // 添加宫格边框
            if (row % 3 === 0 && row !== 0) cell.classList.add('border-top');
            if (col % 3 === 0 && col !== 0) cell.classList.add('border-left');
            
            const value = sudokuBoard[row][col];
            
            if (value !== 0) {
                cell.textContent = value;
                // 检查是否是初始数字
                if (sudokuSolution[row][col] === value && isOriginalCell(row, col)) {
                    cell.classList.add('fixed');
                } else {
                    cell.classList.add('user-input');
                    // 检查是否正确
                    if (value !== sudokuSolution[row][col]) {
                        cell.classList.add('error');
                    }
                }
            }
            
            if (sudokuSelected && sudokuSelected.row === row && sudokuSelected.col === col) {
                cell.classList.add('selected');
            }
            
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            cell.addEventListener('click', () => handleSudokuClick(row, col));
            
            boardElement.appendChild(cell);
        }
    }
}

function isOriginalCell(row, col) {
    // 检查是否是初始就有的数字（通过对比初始状态）
    // 这里简化处理：如果当前值等于解答且不为0，认为是固定的
    return sudokuBoard[row][col] !== 0;
}

function handleSudokuClick(row, col) {
    // 检查是否是固定单元格
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (cell.classList.contains('fixed')) return;
    
    sudokuSelected = { row, col };
    renderSudokuBoard();
}

function setSudokuNumber(num) {
    if (!sudokuSelected) return;
    
    const { row, col } = sudokuSelected;
    
    // 检查是否是固定单元格
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (cell.classList.contains('fixed')) return;
    
    sudokuBoard[row][col] = num;
    renderSudokuBoard();
    updateSudokuProgress();
    
    // 检查是否完成
    if (checkSudokuComplete()) {
        clearInterval(sudokuTimer);
        setTimeout(() => {
            alert(`恭喜完成！\n难度：${getDifficultyName()}\n用时：${formatTime(sudokuTime)}`);
        }, 100);
    }
}

function checkSudokuComplete() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (sudokuBoard[i][j] !== sudokuSolution[i][j]) {
                return false;
            }
        }
    }
    return true;
}

function updateSudokuProgress() {
    let filled = 0;
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (sudokuBoard[i][j] !== 0) filled++;
        }
    }
    const progress = Math.round((filled / 81) * 100);
    document.getElementById('sudoku-progress').textContent = progress + '%';
}

function updateSudokuTime() {
    document.getElementById('sudoku-time').textContent = formatTime(sudokuTime);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getDifficultyName() {
    const names = {
        'easy': '简单',
        'medium': '中等',
        'hard': '困难'
    };
    return names[sudokuDifficulty];
}

function updateSudokuUI() {
    document.getElementById('sudoku-difficulty').textContent = getDifficultyName();
    updateSudokuProgress();
    updateSudokuTime();
}

// 数字按钮事件
document.getElementById('sudoku-numbers').addEventListener('click', (e) => {
    if (e.target.classList.contains('num-btn')) {
        const num = parseInt(e.target.dataset.num);
        setSudokuNumber(num);
    }
});

// 难度按钮事件
document.getElementById('sudoku-new-easy').addEventListener('click', () => {
    initSudokuGame('easy');
});

document.getElementById('sudoku-new-medium').addEventListener('click', () => {
    initSudokuGame('medium');
});

document.getElementById('sudoku-new-hard').addEventListener('click', () => {
    initSudokuGame('hard');
});

// 键盘输入
window.addEventListener('keydown', (e) => {
    if (currentGame !== 'sudoku' || !sudokuSelected) return;
    
    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) {
        setSudokuNumber(num);
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        setSudokuNumber(0);
    }
});


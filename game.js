// Get the canvas and its 2D rendering context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Game Configuration ---
const TILE_SIZE = 40;
const MAP_COLS = canvas.width / TILE_SIZE; // 20
const MAP_ROWS = canvas.height / TILE_SIZE; // 15

// --- Game Assets (Placeholders) ---
const COLORS = {
    player: '#ff6347', // Tomato Red
    ground: '#a0d468', // Light Green
    grass: '#8cc152'  // Darker Green for "tall grass"
};

// --- Game State ---
let gameState = 'world'; // 'world', 'battle', or 'animaldex'
const player = {
    x: 10, // Player's column on the grid
    y: 7,  // Player's row on the grid
};
const animals = [
    { name: 'Squirrel', color: '#9d8170', level: 1 },
    { name: 'Rabbit', color: '#c7c7c7', level: 2 },
    { name: 'Fox', color: '#f59e0b', level: 3 }
];
const animalCollection = new Set();
let currentOpponent = null;
let battleState = {
    problemsSolved: 0,
    currentProblem: null,
    playerAnswer: '',
    feedback: '',
    feedbackTimeout: 0
};

// 0 = ground, 1 = tall grass
const map = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,0,0,0,0,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];

// --- Drawing Functions ---

function drawWorld() {
    for (let row = 0; row < MAP_ROWS; row++) {
        for (let col = 0; col < MAP_COLS; col++) {
            const tile = map[row][col];
            ctx.fillStyle = tile === 1 ? COLORS.grass : COLORS.ground;
            ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    }
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(player.x * TILE_SIZE, player.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
}

function drawBattle() {
    ctx.fillStyle = '#d4d4d8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = currentOpponent.color;
    ctx.fillRect(canvas.width / 2 - 50, 80, 100, 100);
    ctx.fillStyle = '#000';
    ctx.font = '24px "Comic Sans MS"';
    ctx.textAlign = 'center';
    ctx.fillText(currentOpponent.name, canvas.width / 2, 210);
    ctx.font = '48px "Comic Sans MS"';
    ctx.fillText(battleState.currentProblem.text, canvas.width / 2, 300);
    ctx.fillStyle = '#fff';
    ctx.fillRect(canvas.width / 2 - 100, 350, 200, 60);
    ctx.fillStyle = '#000';
    ctx.font = '40px "Comic Sans MS"';
    ctx.fillText(battleState.playerAnswer || '_', canvas.width / 2, 400);
    ctx.font = '24px "Comic Sans MS"';
    ctx.fillText(`Progress: ${battleState.problemsSolved} / 5`, canvas.width / 2, 500);

    if (battleState.feedbackTimeout > 0) {
        ctx.fillStyle = battleState.feedback === 'Correct!' ? '#22c55e' : '#ef4444';
        ctx.font = '30px "Comic Sans MS"';
        ctx.fillText(battleState.feedback, canvas.width / 2, 550);
    }
}

function drawAnimalDex() {
    ctx.fillStyle = '#f4f4f5'; // Light gray background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    ctx.font = '40px "Comic Sans MS"';
    ctx.textAlign = 'center';
    ctx.fillText('My Animal Collection', canvas.width / 2, 60);

    const collected = Array.from(animalCollection);
    if (collected.length === 0) {
        ctx.font = '24px "Comic Sans MS"';
        ctx.fillText('No animals collected yet!', canvas.width / 2, canvas.height / 2);
    } else {
        const itemSize = 100;
        const padding = 20;
        const itemsPerRow = 5;
        collected.forEach((animalName, index) => {
            const animal = animals.find(a => a.name === animalName);
            if (!animal) return;

            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;
            const x = 150 + col * (itemSize + padding);
            const y = 150 + row * (itemSize + padding);

            ctx.fillStyle = animal.color;
            ctx.fillRect(x, y, itemSize, itemSize);
            ctx.fillStyle = '#000';
            ctx.font = '16px "Comic Sans MS"';
            ctx.fillText(animal.name, x + itemSize / 2, y + itemSize + 15);
        });
    }
     ctx.font = '20px "Comic Sans MS"';
     ctx.fillText("Press 'd' or 'Escape' to close", canvas.width / 2, canvas.height - 40);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (gameState === 'world') drawWorld();
    else if (gameState === 'battle') drawBattle();
    else if (gameState === 'animaldex') drawAnimalDex();
}

// --- Game Logic ---

function generateBattleProblem() {
    const level = currentOpponent.level;
    const maxNum = level * 5;
    const num1 = Math.floor(Math.random() * maxNum) + 1;
    const num2 = Math.floor(Math.random() * maxNum) + 1;
    battleState.currentProblem = { text: `${num1} + ${num2} = ?`, answer: num1 + num2 };
    battleState.playerAnswer = '';
}

function checkAnswer() {
    if (parseInt(battleState.playerAnswer, 10) === battleState.currentProblem.answer) {
        battleState.problemsSolved++;
        battleState.feedback = 'Correct!';
        if (battleState.problemsSolved >= 5) {
            winBattle();
        } else {
            generateBattleProblem();
        }
    } else {
        battleState.feedback = 'Try again!';
        battleState.playerAnswer = '';
    }
    battleState.feedbackTimeout = 90;
}

function startBattle() {
    const animalIndex = Math.floor(Math.random() * animals.length);
    currentOpponent = animals[animalIndex];
    gameState = 'battle';
    battleState = { problemsSolved: 0, playerAnswer: '', feedback: '', feedbackTimeout: 0 };
    generateBattleProblem();
}

function winBattle() {
    if (currentOpponent) {
        animalCollection.add(currentOpponent.name);
    }
    endBattle();
}

function endBattle() {
    gameState = 'world';
    currentOpponent = null;
}

function checkForEncounter() {
    if (map[player.y][player.x] === 1) {
        if (Math.random() < 0.2) { // 20% chance
            startBattle();
        }
    }
}

function handleKeyPress(e) {
    e.preventDefault();

    switch (gameState) {
        case 'world':
            const oldX = player.x, oldY = player.y;
            switch (e.key) {
                case 'ArrowUp':
                    if (player.y > 0) player.y--;
                    break;
                case 'ArrowDown':
                    if (player.y < MAP_ROWS - 1) player.y++;
                    break;
                case 'ArrowLeft':
                    if (player.x > 0) player.x--;
                    break;
                case 'ArrowRight':
                    if (player.x < MAP_COLS - 1) player.x++;
                    break;
                case 'd':
                    gameState = 'animaldex';
                    break;
            }
            if (player.x !== oldX || player.y !== oldY) {
                checkForEncounter();
            }
            break;

        case 'battle':
            if (e.key >= '0' && e.key <= '9') battleState.playerAnswer += e.key;
            if (e.key === 'Backspace') battleState.playerAnswer = battleState.playerAnswer.slice(0, -1);
            if (e.key === 'Enter' && battleState.playerAnswer) checkAnswer();
            if (e.key === 'Escape') endBattle(); // Keep for testing
            break;

        case 'animaldex':
            if (e.key === 'd' || e.key === 'Escape') gameState = 'world';
            break;
    }
}

function update() {
    if (battleState.feedbackTimeout > 0) {
        battleState.feedbackTimeout--;
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
window.addEventListener('keydown', handleKeyPress);

// --- Initial Start ---
gameLoop();

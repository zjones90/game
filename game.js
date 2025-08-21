// Get the canvas and its 2D rendering context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Game Objects ---

// Player object
const player = {
    x: canvas.width / 2,
    y: 50, // Start at the top
    width: 40,
    height: 40,
    color: '#ff6347', // A friendly tomato red
    speed: 5
};

// Keyboard input state
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// --- Game State ---
let score = 0;
let difficulty = 1;
let currentProblem = {};
let answerObjects = [];
let message = '';
let messageColor = '#000';
let messageTimeout = 0;

// --- Game Logic ---

function generateProblem() {
    // Increase numbers based on difficulty. Starts with sums up to 5.
    const maxNumber = Math.floor(difficulty / 2) + 4;
    const num1 = Math.floor(Math.random() * maxNumber) + 1;
    const num2 = Math.floor(Math.random() * maxNumber) + 1;
    const correctAnswer = num1 + num2;

    currentProblem = {
        text: `${num1} + ${num2} = ?`,
        correctAnswer: correctAnswer
    };

    // Create answer options
    answerObjects = [];
    const correctIndex = Math.floor(Math.random() * 3);
    const answers = new Set([correctAnswer]); // Use a set to avoid duplicate answers

    for (let i = 0; i < 3; i++) {
        let value;
        if (i === correctIndex) {
            value = correctAnswer;
        } else {
            // Generate a plausible but incorrect answer nearby
            do {
                const offset = (Math.floor(Math.random() * 5) - 2) || 1; // Avoid offset of 0
                value = correctAnswer + offset;
            } while (answers.has(value) || value < 0);
        }
        answers.add(value);

        answerObjects.push({
            x: 150 + i * 200, // Position them across the screen
            y: canvas.height - 150,
            width: 80,
            height: 80,
            color: '#4682b4', // A friendly steel blue
            value: value,
            isCorrect: value === correctAnswer
        });
    }
}

function checkCollision(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

function handleCollision() {
    answerObjects.forEach(answer => {
        if (checkCollision(player, answer)) {
            if (answer.isCorrect) {
                score += 10;
                difficulty++;
                message = 'Correct! Great job!';
                messageColor = '#2e8b57'; // Sea Green
                generateProblem();
            } else {
                score = Math.max(0, score - 5); // Don't go below zero
                message = 'Not quite, try again!';
                messageColor = '#dc143c'; // Crimson Red
            }
            // Reset player position after an answer
            player.x = canvas.width / 2;
            player.y = 50;

            // Show message for a short time
            messageTimeout = 120; // 120 frames = ~2 seconds
        }
    });
}

// This function will update the game state for each frame
function update() {
    // Move player based on which keys are pressed
    if (keys.ArrowUp && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys.ArrowDown && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
    if (keys.ArrowLeft && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.ArrowRight && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    handleCollision();

    if (messageTimeout > 0) {
        messageTimeout--;
    }
}

// This function will draw everything on the canvas
function draw() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw the answer objects
    answerObjects.forEach(answer => {
        ctx.fillStyle = answer.color;
        ctx.fillRect(answer.x, answer.y, answer.width, answer.height);
        ctx.fillStyle = '#fff';
        ctx.font = '30px "Comic Sans MS", "Chalkboard SE", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(answer.value, answer.x + answer.width / 2, answer.y + answer.height / 2);
    });

    // Draw the score and difficulty
    ctx.fillStyle = '#000';
    ctx.font = '24px "Comic Sans MS", "Chalkboard SE", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Score: ${score}`, 20, 20);
    ctx.fillText(`Level: ${difficulty}`, canvas.width - 120, 20);


    // Draw the math problem
    ctx.fillStyle = '#000';
    ctx.font = '40px "Comic Sans MS", "Chalkboard SE", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(currentProblem.text, canvas.width / 2, 80);

    // Draw feedback message
    if (messageTimeout > 0) {
        ctx.fillStyle = messageColor;
        ctx.font = '30px "Comic Sans MS", "Chalkboard SE", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(message, canvas.width / 2, canvas.height / 2 - 60);
    }
}

// The main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---

// Listen for key presses to move the player
window.addEventListener('keydown', (e) => {
    if (e.key in keys) {
        e.preventDefault(); // Prevent arrow keys from scrolling the page
        keys[e.key] = true;
    }
});

// Listen for key releases
window.addEventListener('keyup', (e) => {
    if (e.key in keys) {
        e.preventDefault();
        keys[e.key] = false;
    }
});

// --- Start the Game ---
generateProblem();
gameLoop();

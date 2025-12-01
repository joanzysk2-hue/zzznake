const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Configuración del juego
const gridSize = 20;
const tileCount = canvas.width / gridSize;
let score = 0;

// Velocidad del juego (ms)
const gameSpeed = 100;

// Estado de la serpiente
let snake = [
    { x: 10, y: 10 }, // Cabeza
];
let dx = 0;
let dy = 0;

// Estado de la comida
let food = { x: 15, y: 15 };

// Bucle del juego
let gameLoop;

function startGame() {
    // Resetear estado
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.innerText = score;
    createFood();
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(main, gameSpeed);
}

function main() {
    if (hasGameEnded()) {
        alert(`¡Juego Terminado! Puntuación: ${score}`);
        startGame();
        return;
    }

    changingDirection = false;
    clearCanvas();
    drawFood();
    advanceSnake();
    drawSnake();
}

function clearCanvas() {
    ctx.fillStyle = '#161b22'; // Coincide con CSS --game-bg
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        // Color diferente para la cabeza
        ctx.fillStyle = index === 0 ? '#00ff41' : '#00cc33';
        ctx.strokeStyle = '#0d1117';
        
        // Efecto de brillo para la cabeza
        if (index === 0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00ff41';
        } else {
            ctx.shadowBlur = 0;
        }

        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
        ctx.strokeRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
        
        // Resetear sombra
        ctx.shadowBlur = 0;
    });
}

function advanceSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    const didEatFood = snake[0].x === food.x && snake[0].y === food.y;
    if (didEatFood) {
        score += 10;
        scoreElement.innerText = score;
        createFood();
    } else {
        snake.pop();
    }
}

function drawFood() {
    ctx.fillStyle = '#ff0055';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
    ctx.shadowBlur = 0;
}

function randomFood(min, max) {
    return Math.round((Math.random() * (max - min) + min) / gridSize) * gridSize;
}

function createFood() {
    food.x = Math.floor(Math.random() * tileCount);
    food.y = Math.floor(Math.random() * tileCount);

    // Evitar que la comida aparezca sobre la serpiente
    snake.forEach(function isFoodOnSnake(part) {
        const foodIsoOnSnake = part.x == food.x && part.y == food.y;
        if (foodIsoOnSnake) createFood();
    });
}

function hasGameEnded() {
    // Si no se mueve, no puede perder
    if (dx === 0 && dy === 0) return false;

    // Colisión con paredes
    const hitLeftWall = snake[0].x < 0;
    const hitRightWall = snake[0].x > tileCount - 1;
    const hitTopWall = snake[0].y < 0;
    const hitBottomWall = snake[0].y > tileCount - 1;

    // Colisión consigo misma
    let hitSelf = false;
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) {
            hitSelf = true;
            break;
        }
    }

    return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall || hitSelf;
}

let changingDirection = false;

function changeDirection(event) {
    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    if (changingDirection) return;
    changingDirection = true;

    const keyPressed = event.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = 1;
    }
}

document.addEventListener("keydown", changeDirection);

// Iniciar juego
startGame();

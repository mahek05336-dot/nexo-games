

// =================================
// NEXO GAMES - JAVASCRIPT
// =================================

// 1. SEARCH GAMES

const searchInput = document.getElementById("search");

searchInput.addEventListener("input", function () {
    const searchValue = searchInput.value.toLowerCase();
    const gameCards = document.querySelectorAll(".game-card");

    gameCards.forEach(function (card) {
        const gameName = card.querySelector("h3").textContent.toLowerCase();
        card.style.display = gameName.includes(searchValue) ? "block" : "none";
    });
});


// 2. SNAKE GAME INTERFACE

const gameWindow = document.createElement("div");

gameWindow.id = "gameWindow";

gameWindow.innerHTML = `
    <div id="gameBox">

        <div class="game-header">
            <h2>🐍 SNAKE GAME</h2>
            <button id="closeGame">✕</button>
        </div>

        <div class="score-board">
            SCORE: <span id="score">0</span>
        </div>

        <canvas id="snakeCanvas" width="400" height="400"></canvas>

        <div id="gameMessage">
            <h2>READY TO PLAY?</h2>
            <p>Collect food and avoid hitting yourself!</p>
            <button id="startGame">START GAME</button>
        </div>

        <div class="game-controls">
            <button id="up">⬆️</button>
            <div>
                <button id="left">⬅️</button>
                <button id="down">⬇️</button>
                <button id="right">➡️</button>
            </div>
        </div>

        <p class="game-instructions">
            Use your keyboard arrow keys to control the snake.
        </p>

    </div>
`;

document.body.appendChild(gameWindow);


// 3. GAME DESIGN

const gameStyle = document.createElement("style");

gameStyle.textContent = `
#gameWindow {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,0.92);
    justify-content: center;
    align-items: center;
    padding: 15px;
    overflow-y: auto;
}

#gameBox {
    background: #171725;
    border: 1px solid #9333ea;
    border-radius: 18px;
    padding: 25px;
    text-align: center;
    width: 100%;
    max-width: 480px;
    color: white;
    position: relative;
}

.game-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.game-header h2 {
    margin: 0;
    font-size: 22px;
}

#closeGame {
    background: #9333ea;
    color: white;
    border: none;
    padding: 9px 14px;
    border-radius: 7px;
    cursor: pointer;
}

.score-board {
    color: #c084fc;
    font-weight: bold;
    margin-bottom: 12px;
}

#snakeCanvas {
    background: #080d17;
    border: 2px solid #9333ea;
    border-radius: 8px;
    width: 100%;
    max-width: 400px;
    aspect-ratio: 1 / 1;
}

#gameMessage {
    margin-top: 15px;
}

#gameMessage h2 {
    margin-bottom: 10px;
}

#gameMessage p {
    color: #aaa;
    margin-bottom: 12px;
}

#gameMessage button {
    background: #9333ea;
    color: white;
    padding: 12px 25px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
}

.game-controls {
    margin-top: 15px;
}

.game-controls button {
    background: #292940;
    color: white;
    border: 1px solid #9333ea;
    padding: 12px 19px;
    border-radius: 8px;
    margin: 3px;
    font-size: 18px;
    cursor: pointer;
}

.game-instructions {
    color: #aaa;
    font-size: 12px;
    margin-top: 15px;
}
`;

document.head.appendChild(gameStyle);


// 4. SNAKE GAME LOGIC

const canvas = document.getElementById("snakeCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const message = document.getElementById("gameMessage");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameLoop;
let running = false;


// RESET GAME

function resetGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    scoreDisplay.textContent = score;

    createFood();
    drawGame();
}


// CREATE FOOD

function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } while (snake.some(part =>
        part.x === food.x && part.y === food.y
    ));
}


// DRAW GAME

function drawGame() {
    ctx.fillStyle = "#080d17";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#c084fc" : "#9333ea";

        ctx.fillRect(
            part.x * gridSize + 1,
            part.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
    });

    // Draw food

    ctx.fillStyle = "#ff4757";
    ctx.beginPath();

    ctx.arc(
        food.x * gridSize + 10,
        food.y * gridSize + 10,
        8,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// START GAME

function startSnakeGame() {
    clearInterval(gameLoop);

    resetGame();

    running = true;
    message.style.display = "none";

    gameLoop = setInterval(moveSnake, 120);
}


// MOVE SNAKE

function moveSnake() {
    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Check wall collision

    if (
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount
    ) {
        endGame();
        return;
    }

    // Check food

    const ateFood = head.x === food.x && head.y === food.y;

    // Check snake collision
    // Moving into the current tail position is allowed if
    // the tail will move away on this turn.

    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);

    if (bodyToCheck.some(part =>
        part.x === head.x && part.y === head.y
    )) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (ateFood) {
        score += 10;
        scoreDisplay.textContent = score;
        createFood();
    } else {
        snake.pop();
    }

    drawGame();
}


// GAME OVER

function endGame() {
    clearInterval(gameLoop);
    running = false;

    message.innerHTML = `
        <h2>GAME OVER!</h2>
        <p>Your final score: ${score}</p>
        <button id="restartGame">PLAY AGAIN</button>
    `;

    message.style.display = "block";

    document.getElementById("restartGame").onclick = startSnakeGame;
}


// 5. KEYBOARD CONTROLS

document.addEventListener("keydown", function (event) {

    if (!running) return;

    const keys = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
    };

    const newDirection = keys[event.key];

    if (!newDirection) return;

    event.preventDefault();

    if (
        newDirection.x !== -direction.x ||
        newDirection.y !== -direction.y
    ) {
        nextDirection = newDirection;
    }
});


// 6. MOBILE BUTTON CONTROLS

function changeDirection(x, y) {
    if (!running) return;

    if (x !== -direction.x || y !== -direction.y) {
        nextDirection = { x, y };
    }
}

document.getElementById("up").onclick =
    () => changeDirection(0, -1);

document.getElementById("down").onclick =
    () => changeDirection(0, 1);

document.getElementById("left").onclick =
    () => changeDirection(-1, 0);

document.getElementById("right").onclick =
    () => changeDirection(1, 0);


// 7. OPEN AND CLOSE GAME


function playGame(game) {

    if (game === "snake") {

        gameWindow.style.display = "flex";

        message.innerHTML = `
            <h2>READY TO PLAY?</h2>
            <p>Collect food and avoid hitting yourself!</p>
            <button id="startGame">START GAME</button>
        `;

        message.style.display = "block";
        resetGame();

        document.getElementById("startGame").onclick =
            startSnakeGame;

    } else if (game === "memory") {

        openMemoryGame();

    } else if (game === "basketball") {

        openBasketballGame();

    } else {

        alert("This game is coming soon!");

    }

}


function closeGame() {
    clearInterval(gameLoop);
    running = false;
    gameWindow.style.display = "none";
}

document.getElementById("closeGame").onclick = closeGame;

console.log("NEXO GAMES is running!");

// =====================================
// NEXO GAMES - MEMORY GAME
// =====================================

// 1. CREATE MEMORY GAME WINDOW

const memoryWindow = document.createElement("div");
memoryWindow.id = "memoryWindow";

memoryWindow.innerHTML = `
    <div class="memory-box">

        <div class="memory-header">
            <h2>🧩 MEMORY GAME</h2>
            <button id="closeMemory">✕</button>
        </div>

        <div class="memory-info">
            <span>Moves: <b id="memoryMoves">0</b></span>
            <span>Matches: <b id="memoryMatches">0 / 6</b></span>
        </div>

        <div id="memoryGrid"></div>

        <div id="memoryMessage">
            <h2>READY TO PLAY?</h2>
            <p>Find all six matching pairs!</p>
            <button id="startMemory">START GAME</button>
        </div>

    </div>
`;

document.body.appendChild(memoryWindow);


// 2. MEMORY GAME DESIGN

const memoryStyle = document.createElement("style");

memoryStyle.textContent = `
#memoryWindow {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 10000;
    background: rgba(0,0,0,0.94);
    justify-content: center;
    align-items: center;
    padding: 15px;
    overflow-y: auto;
}

.memory-box {
    background: #171725;
    border: 1px solid #9333ea;
    border-radius: 18px;
    padding: 25px;
    width: 100%;
    max-width: 480px;
    color: white;
    text-align: center;
}

.memory-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.memory-header h2 {
    font-size: 21px;
    margin: 0;
}

#closeMemory {
    background: #9333ea;
    color: white;
    border: none;
    padding: 9px 14px;
    border-radius: 7px;
    cursor: pointer;
}

.memory-info {
    display: flex;
    justify-content: space-between;
    color: #c084fc;
    margin-bottom: 20px;
    font-size: 15px;
}

#memoryGrid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
}

.memory-card {
    aspect-ratio: 1;
    background: #292940;
    border: 1px solid #9333ea;
    border-radius: 12px;
    color: white;
    font-size: 30px;
    cursor: pointer;
    transition: 0.2s;
}

.memory-card:hover {
    background: #393052;
    transform: scale(1.04);
}

.memory-card.matched {
    background: #174b37;
    border-color: #22c55e;
    cursor: default;
}

#memoryMessage {
    margin-top: 20px;
}

#memoryMessage h2 {
    margin-bottom: 10px;
}

#memoryMessage p {
    color: #aaa;
    margin-bottom: 15px;
}

#memoryMessage button {
    background: #9333ea;
    color: white;
    border: none;
    padding: 12px 25px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
}

@media(max-width: 400px) {
    .memory-card {
        font-size: 23px;
    }
}
`;

document.head.appendChild(memoryStyle);


// 3. MEMORY GAME VARIABLES

const memorySymbols = [
    "🍕", "🚀", "🎮",
    "🐱", "⚽", "🍩"
];

let memoryCards = [];
let firstCard = null;
let secondCard = null;
let memoryLocked = false;
let memoryMoves = 0;
let memoryMatches = 0;


// 4. START MEMORY GAME

function startMemoryGame() {

    memoryCards = [...memorySymbols, ...memorySymbols];

    // Shuffle cards

    memoryCards.sort(() => Math.random() - 0.5);

    firstCard = null;
    secondCard = null;
    memoryLocked = false;

    memoryMoves = 0;
    memoryMatches = 0;

    document.getElementById("memoryMoves").textContent = 0;
    document.getElementById("memoryMatches").textContent = "0 / 6";

    document.getElementById("memoryMessage").style.display = "none";

    const grid = document.getElementById("memoryGrid");

    grid.innerHTML = "";

    memoryCards.forEach((symbol, index) => {

        const card = document.createElement("button");

        card.className = "memory-card";
        card.textContent = "?";

        card.dataset.symbol = symbol;

        card.addEventListener("click", function() {
            flipMemoryCard(card);
        });

        grid.appendChild(card);

    });

}


// 5. FLIP CARDS

function flipMemoryCard(card) {

    if (memoryLocked) return;
    if (card.classList.contains("matched")) return;
    if (card === firstCard) return;

    card.textContent = card.dataset.symbol;

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;

    memoryMoves++;

    document.getElementById("memoryMoves").textContent = memoryMoves;

    checkMemoryMatch();

}


// 6. CHECK MATCHING CARDS

function checkMemoryMatch() {

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {

        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        memoryMatches++;

        document.getElementById("memoryMatches").textContent =
            memoryMatches + " / 6";

        firstCard = null;
        secondCard = null;

        if (memoryMatches === 6) {
            setTimeout(memoryWin, 400);
        }

    } else {

        memoryLocked = true;

        setTimeout(function() {

            firstCard.textContent = "?";
            secondCard.textContent = "?";

            firstCard = null;
            secondCard = null;

            memoryLocked = false;

        }, 800);

    }

}


// 7. WIN SCREEN

function memoryWin() {

    const message = document.getElementById("memoryMessage");

    message.innerHTML = `
        <h2>🎉 YOU WON!</h2>
        <p>You found all six pairs in ${memoryMoves} moves!</p>
        <button id="restartMemory">PLAY AGAIN</button>
    `;

    message.style.display = "block";

    document.getElementById("restartMemory").onclick =
        startMemoryGame;

}


// 8. OPEN AND CLOSE MEMORY GAME

function openMemoryGame() {

    memoryWindow.style.display = "flex";

    document.getElementById("memoryMessage").innerHTML = `
        <h2>READY TO PLAY?</h2>
        <p>Find all six matching pairs!</p>
        <button id="startMemory">START GAME</button>
    `;

    document.getElementById("memoryMessage").style.display = "block";

    document.getElementById("memoryGrid").innerHTML = "";

    document.getElementById("memoryMoves").textContent = "0";
    document.getElementById("memoryMatches").textContent = "0 / 6";

    document.getElementById("startMemory").onclick =
        startMemoryGame;

}

document.getElementById("closeMemory").onclick = function() {
    memoryWindow.style.display = "none";
};

console.log("NEXO MEMORY GAME loaded!");

// ==========================================
// NEXO GAMES - 3D BASKETBALL
// ==========================================

// 1. GAME WINDOW

const bbWindow = document.createElement("div");
bbWindow.id = "bbWindow";

bbWindow.innerHTML = `
    <div id="bbPanel">

        <div class="bbHeader">
            <h2>🏀 BASKETBALL CHALLENGE</h2>
            <button id="bbClose">✕</button>
        </div>

        <div class="bbStats">
            <span>SCORE: <b id="bbScore">0</b></span>
            <span>TIME: <b id="bbTime">60</b>s</span>
        </div>

        <div id="bbScene"></div>

        <div id="bbMessage">
            <h2>🏀 READY TO SHOOT?</h2>
            <p>Drag to aim, then release to shoot!</p>
            <button id="bbStart">START GAME</button>
        </div>

        <p class="bbInstructions">
            Drag left or right to aim. Release to shoot.
        </p>

    </div>
`;

document.body.appendChild(bbWindow);


// 2. GAME DESIGN

const bbStyle = document.createElement("style");

bbStyle.textContent = `
#bbWindow {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 11000;
    background: rgba(0,0,0,0.96);
    justify-content: center;
    align-items: center;
    padding: 12px;
    overflow-y: auto;
}

#bbPanel {
    width: 100%;
    max-width: 850px;
    background: #171725;
    border: 1px solid #9333ea;
    border-radius: 18px;
    padding: 18px;
    color: white;
    text-align: center;
}

.bbHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
}

.bbHeader h2 {
    font-size: 20px;
    margin: 0;
}

#bbClose {
    background: #9333ea;
    color: white;
    border: none;
    padding: 9px 14px;
    border-radius: 7px;
    cursor: pointer;
}

.bbStats {
    display: flex;
    justify-content: space-around;
    color: #c084fc;
    font-weight: bold;
    margin-bottom: 12px;
}

#bbScene {
    width: 100%;
    height: 450px;
    overflow: hidden;
    border: 2px solid #9333ea;
    border-radius: 12px;
    background: #080b18;
    touch-action: none;
}

#bbScene canvas {
    display: block;
    width: 100%;
    height: 100%;
}

#bbMessage {
    margin-top: 16px;
}

#bbMessage h2 {
    margin-bottom: 8px;
}

#bbMessage p {
    color: #bbb;
    margin-bottom: 14px;
}

#bbMessage button {
    background: #9333ea;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 13px 27px;
    font-weight: bold;
    cursor: pointer;
}

.bbInstructions {
    color: #aaa;
    font-size: 13px;
    margin-top: 14px;
}

@media(max-width: 600px) {
    #bbScene {
        height: 380px;
    }

    .bbHeader h2 {
        font-size: 16px;
    }
}
`;

document.head.appendChild(bbStyle);


// 3. THREE.JS VARIABLES

let bbScene;
let bbCamera;
let bbRenderer;
let bbBall;
let bbHoop;

let bbAnimation;
let bbTimer;
let bbRunning = false;

let bbScore = 0;
let bbTime = 60;

let bbBallMoving = false;
let bbVelocity = null;
let bbPreviousZ = 0;
let bbScored = false;

let bbPointerStart = null;
let bbAim = 0;


// 4. CREATE 3D COURT

function bbCreateScene() {

    const container = document.getElementById("bbScene");

    if (bbRenderer) {
        cancelAnimationFrame(bbAnimation);
        bbRenderer.dispose();
        container.innerHTML = "";
    }

    bbScene = new THREE.Scene();

    bbScene.background = new THREE.Color("#10152b");

    bbScene.fog = new THREE.Fog("#10152b", 15, 35);


    // CAMERA

    bbCamera = new THREE.PerspectiveCamera(
        55,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    bbCamera.position.set(0, 5, 13);

    bbCamera.lookAt(0, 2, -2);


    // RENDERER

    bbRenderer = new THREE.WebGLRenderer({
        antialias: true
    });

    bbRenderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    bbRenderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    bbRenderer.shadowMap.enabled = true;

    bbRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(bbRenderer.domElement);


    // LIGHTING

    const ambient = new THREE.HemisphereLight(
        0xffffff,
        0x554466,
        2
    );

    bbScene.add(ambient);

    const light = new THREE.DirectionalLight(
        0xffffff,
        3
    );

    light.position.set(-5, 10, 8);
    light.castShadow = true;

    bbScene.add(light);


    // FLOOR

    const floorGeometry = new THREE.BoxGeometry(
        12, 0.3, 22
    );

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: "#a96b38",
        roughness: 0.75
    });

    const floor = new THREE.Mesh(
        floorGeometry,
        floorMaterial
    );

    floor.position.set(0, -0.15, -2);

    floor.receiveShadow = true;

    bbScene.add(floor);


    // COURT LINES

    const lineMaterial = new THREE.MeshBasicMaterial({
        color: "#ffffff"
    });

    function bbLine(x1, z1, x2, z2) {

        const points = [
            new THREE.Vector3(x1, 0.012, z1),
            new THREE.Vector3(x2, 0.012, z2)
        ];

        const geometry = new THREE.BufferGeometry()
            .setFromPoints(points);

        const line = new THREE.Line(
            geometry,
            lineMaterial
        );

        bbScene.add(line);
    }

    bbLine(-5.5, 8, 5.5, 8);
    bbLine(-5.5, -12, 5.5, -12);
    bbLine(-5.5, 8, -5.5, -12);
    bbLine(5.5, 8, 5.5, -12);

    bbLine(-2, -7, 2, -7);
    bbLine(-2, -7, -2, -12);
    bbLine(2, -7, 2, -12);


    // BACKBOARD

    const board = new THREE.Mesh(
        new THREE.BoxGeometry(3, 1.8, 0.15),
        new THREE.MeshStandardMaterial({
            color: "#eeeeff",
            roughness: 0.3
        })
    );

    board.position.set(0, 4.1, -8);

    bbScene.add(board);


    // BACKBOARD TARGET SQUARE

    const square = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.65, 0.03),
        new THREE.MeshBasicMaterial({
            color: "#9333ea"
        })
    );

    square.position.set(0, 4, -7.91);

    bbScene.add(square);


    // HOOP SUPPORT

    const support = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 4, 0.2),
        new THREE.MeshStandardMaterial({
            color: "#777777"
        })
    );

    support.position.set(0, 2, -8.5);

    bbScene.add(support);


    // RIM

    const rimGeometry = new THREE.TorusGeometry(
        0.48, 0.045, 12, 48
    );

    const rim = new THREE.Mesh(
        rimGeometry,
        new THREE.MeshStandardMaterial({
            color: "#ff5a24",
            metalness: 0.4,
            roughness: 0.4
        })
    );

    rim.rotation.x = Math.PI / 2;

    rim.position.set(0, 3.05, -7.3);

    bbScene.add(rim);

    bbHoop = rim;


    // NET - SIMPLE 3D NET SHAPE

    const netMaterial = new THREE.LineBasicMaterial({
        color: "#ffffff"
    });

    for (let i = 0; i < 8; i++) {

        const angle = (i / 8) * Math.PI * 2;

        const points = [
            new THREE.Vector3(
                Math.cos(angle) * 0.46,
                3.03,
                -7.3 + Math.sin(angle) * 0.46
            ),
            new THREE.Vector3(
                Math.cos(angle) * 0.25,
                2.35,
                -7.3 + Math.sin(angle) * 0.25
            )
        ];

        const geometry = new THREE.BufferGeometry()
            .setFromPoints(points);

        bbScene.add(
            new THREE.Line(geometry, netMaterial)
        );
    }


    // BASKETBALL

    const ballGeometry = new THREE.SphereGeometry(
        0.27, 32, 32
    );

    const ballMaterial = new THREE.MeshStandardMaterial({
        color: "#f47b20",
        roughness: 0.65
    });

    bbBall = new THREE.Mesh(
        ballGeometry,
        ballMaterial
    );

    bbBall.castShadow = true;

    bbScene.add(bbBall);


    // BALL SEAMS

    const seamMaterial = new THREE.MeshBasicMaterial({
        color: "#29150b"
    });

    const seam1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.271, 0.008, 6, 40),
        seamMaterial
    );

    bbBall.add(seam1);

    const seam2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.271, 0.008, 6, 40),
        seamMaterial
    );

    seam2.rotation.y = Math.PI / 2;

    bbBall.add(seam2);


    // INITIAL BALL POSITION

    bbResetBall();

}


// 5. RESET BALL

function bbResetBall() {

    bbBall.position.set(0, 1.1, 5);

    bbBall.rotation.set(0, 0, 0);

    bbBallMoving = false;

    bbVelocity = null;

    bbScored = false;
}


// 6. SHOOT BASKETBALL

function bbShoot() {

    if (!bbRunning || bbBallMoving) return;

    const flightTime = 1.25;

    const targetX = bbAim * 1.5;

    const targetY = 3.05;
    const targetZ = -7.3;

    const start = bbBall.position;

    bbVelocity = {
        x: (targetX - start.x) / flightTime,
        y: (targetY - start.y + 0.5 * 9.8 * flightTime * flightTime) / flightTime,
        z: (targetZ - start.z) / flightTime
    };

    bbPreviousZ = start.z;

    bbBallMoving = true;

    bbScored = false;
}


// 7. UPDATE BALL PHYSICS

function bbUpdateBall(delta) {

    if (!bbBallMoving || !bbVelocity) return;

    bbPreviousZ = bbBall.position.z;

    bbBall.position.x += bbVelocity.x * delta;
    bbBall.position.y += bbVelocity.y * delta;
    bbBall.position.z += bbVelocity.z * delta;

    bbVelocity.y -= 9.8 * delta;

    bbBall.rotation.x += 5 * delta;
    bbBall.rotation.z += 4 * delta;


    // CHECK WHETHER BALL PASSES THROUGH THE RIM

    if (
        !bbScored &&
        bbPreviousZ > -7.3 &&
        bbBall.position.z <= -7.3
    ) {

        const distance = Math.sqrt(
            bbBall.position.x * bbBall.position.x +
            Math.pow(bbBall.position.y - 3.05, 2)
        );

        if (distance < 0.28) {

            bbScored = true;

            bbScore += 2;

            document.getElementById("bbScore").textContent =
                bbScore;

        }
    }


    // RESET AFTER SHOT

    if (bbBall.position.y < -1 || bbBall.position.z < -9) {

        bbResetBall();

    }

}


// 8. GAME ANIMATION

let bbClock;

function bbAnimate() {

    bbAnimation = requestAnimationFrame(bbAnimate);

    const delta = Math.min(bbClock.getDelta(), 0.04);

    if (bbRunning) {
        bbUpdateBall(delta);
    }

    bbRenderer.render(bbScene, bbCamera);

}


// 9. START GAME

function bbStartGame() {

    bbScore = 0;
    bbTime = 60;

    document.getElementById("bbScore").textContent = 0;
    document.getElementById("bbTime").textContent = 60;

    document.getElementById("bbMessage").style.display = "none";

    bbResetBall();

    bbRunning = true;

    clearInterval(bbTimer);

    bbTimer = setInterval(function() {

        if (!bbRunning) return;

        bbTime--;

        document.getElementById("bbTime").textContent =
            bbTime;

        if (bbTime <= 0) {
            bbEndGame();
        }

    }, 1000);

}


// 10. GAME OVER

function bbEndGame() {

    bbRunning = false;

    clearInterval(bbTimer);

    document.getElementById("bbMessage").innerHTML = `
        <h2>🏀 TIME'S UP!</h2>
        <p>Your final score: ${bbScore}</p>
        <button id="bbRestart">PLAY AGAIN</button>
    `;

    document.getElementById("bbMessage").style.display = "block";

    document.getElementById("bbRestart").onclick =
        bbStartGame;

}


// 11. AIM WITH MOUSE OR TOUCH

const bbContainer = document.getElementById("bbScene");

bbContainer.addEventListener("pointerdown", function(event) {

    if (!bbRunning || bbBallMoving) return;

    bbPointerStart = event.clientX;

    bbContainer.setPointerCapture(event.pointerId);

});

bbContainer.addEventListener("pointerup", function(event) {

    if (!bbRunning || bbBallMoving || bbPointerStart === null) return;

    const difference = event.clientX - bbPointerStart;

    bbAim = Math.max(-1, Math.min(1, difference / 180));

    bbPointerStart = null;

    bbShoot();

});


// 12. OPEN BASKETBALL GAME

function openBasketballGame() {

    bbWindow.style.display = "flex";

    document.getElementById("bbMessage").innerHTML = `
        <h2>🏀 READY TO SHOOT?</h2>
        <p>Drag left or right to aim, then release to shoot!</p>
        <button id="bbStart">START GAME</button>
    `;

    document.getElementById("bbMessage").style.display = "block";

    bbScore = 0;
    bbTime = 60;

    document.getElementById("bbScore").textContent = 0;
    document.getElementById("bbTime").textContent = 60;

    bbCreateScene();

    bbClock = new THREE.Clock();

    bbAnimate();

    document.getElementById("bbStart").onclick =
        bbStartGame;

}


// 13. CLOSE GAME

function bbCloseGame() {

    bbRunning = false;

    clearInterval(bbTimer);

    cancelAnimationFrame(bbAnimation);

    bbWindow.style.display = "none";

}

document.getElementById("bbClose").onclick =
    bbCloseGame;

console.log("NEXO 3D BASKETBALL LOADED!");

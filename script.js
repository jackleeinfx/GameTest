const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Resize canvas to full screen
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Ball {
    constructor(x, y, vx, vy, radius, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.radius = radius;
        this.color = color;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
    }
}

// Game Configuration
const BALL_RADIUS = 15;
const BALL_SPEED = 6;
const BALL_COUNT = 15; // Per side
const BORDER_PUSH = 5;

// Game State
let borderX;
let ballsRed = [];
let ballsBlue = [];
let animationId;

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

function init() {
    borderX = canvas.width / 2;
    ballsRed = [];
    ballsBlue = [];

    // Spawn Red Balls (Left Side)
    for (let i = 0; i < BALL_COUNT; i++) {
        let x = randomRange(BALL_RADIUS, borderX - BALL_RADIUS);
        let y = randomRange(BALL_RADIUS, canvas.height - BALL_RADIUS);
        // Random velocity
        let angle = randomRange(0, Math.PI * 2);
        let vx = Math.cos(angle) * BALL_SPEED;
        let vy = Math.sin(angle) * BALL_SPEED;
        ballsRed.push(new Ball(x, y, vx, vy, BALL_RADIUS, '#FF4444'));
    }

    // Spawn Blue Balls (Right Side)
    for (let i = 0; i < BALL_COUNT; i++) {
        let x = randomRange(borderX + BALL_RADIUS, canvas.width - BALL_RADIUS);
        let y = randomRange(BALL_RADIUS, canvas.height - BALL_RADIUS);
        let angle = randomRange(0, Math.PI * 2);
        let vx = Math.cos(angle) * BALL_SPEED;
        let vy = Math.sin(angle) * BALL_SPEED;
        ballsBlue.push(new Ball(x, y, vx, vy, BALL_RADIUS, '#4444FF'));
    }
}

function update() {
    // Red Balls
    for (let ball of ballsRed) {
        ball.update();

        // Top Wall
        if (ball.y - ball.radius < 0) {
            ball.y = ball.radius;
            ball.vy *= -1;
        }
        // Bottom Wall
        if (ball.y + ball.radius > canvas.height) {
            ball.y = canvas.height - ball.radius;
            ball.vy *= -1;
        }
        // Left Wall
        if (ball.x - ball.radius < 0) {
            ball.x = ball.radius;
            ball.vx *= -1;
        }

        // Border Interaction (Red hits Border)
        if (ball.x + ball.radius > borderX) {
            ball.x = borderX - ball.radius;
            ball.vx *= -1;
            borderX += BORDER_PUSH;
        }
    }

    // Clamp Border
    if (borderX < 0) borderX = 0;
    if (borderX > canvas.width) borderX = canvas.width;

    // Blue Balls
    for (let ball of ballsBlue) {
        ball.update();

        // Top Wall
        if (ball.y - ball.radius < 0) {
            ball.y = ball.radius;
            ball.vy *= -1;
        }
        // Bottom Wall
        if (ball.y + ball.radius > canvas.height) {
            ball.y = canvas.height - ball.radius;
            ball.vy *= -1;
        }
        // Right Wall
        if (ball.x + ball.radius > canvas.width) {
            ball.x = canvas.width - ball.radius;
            ball.vx *= -1;
        }

        // Border Interaction (Blue hits Border)
        if (ball.x - ball.radius < borderX) {
            ball.x = borderX + ball.radius;
            ball.vx *= -1;
            borderX -= BORDER_PUSH;
        }
    }

    // Clamp Border
    if (borderX < 0) borderX = 0;
    if (borderX > canvas.width) borderX = canvas.width;
}

const scoreEl = document.getElementById('score');

function draw() {
    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Territories
    // Red Territory
    ctx.fillStyle = 'rgba(255, 68, 68, 0.2)'; // Light Red
    ctx.fillRect(0, 0, borderX, canvas.height);

    // Blue Territory
    ctx.fillStyle = 'rgba(68, 68, 255, 0.2)'; // Light Blue
    ctx.fillRect(borderX, 0, canvas.width - borderX, canvas.height);

    // Draw Border Line
    ctx.beginPath();
    ctx.moveTo(borderX, 0);
    ctx.lineTo(borderX, canvas.height);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw Balls
    for (let ball of ballsRed) {
        ball.draw(ctx);
    }
    for (let ball of ballsBlue) {
        ball.draw(ctx);
    }

    // Update Score
    let redPercent = (borderX / canvas.width * 100).toFixed(1);
    let bluePercent = (100 - redPercent).toFixed(1);
    scoreEl.innerText = `Red: ${redPercent}% | Blue: ${bluePercent}%`;
}

function loop() {
    update();
    draw();
    animationId = requestAnimationFrame(loop);
}

init();
loop();

document.getElementById('restart-btn').addEventListener('click', () => {
    init();
});

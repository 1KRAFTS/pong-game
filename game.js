const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const PADDLE_MARGIN = 10;
const BALL_RADIUS = 10;
const PLAYER_COLOR = "#03A9F4";
const AI_COLOR = "#E91E63";
const BALL_COLOR = "#fff";
const NET_COLOR = "#fff";
const FPS = 60;

// Paddle objects
const player = {
    x: PADDLE_MARGIN,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: PLAYER_COLOR
};

const ai = {
    x: canvas.width - PADDLE_MARGIN - PADDLE_WIDTH,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: AI_COLOR,
    speed: 6
};

// Ball object
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: BALL_RADIUS,
    speed: 7,
    velocityX: 7 * (Math.random() > 0.5 ? 1 : -1),
    velocityY: 7 * (Math.random() * 2 - 1)
};

// Utility functions
function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    for (let i = 0; i < canvas.height; i += 30) {
        drawRect(canvas.width / 2 - 1, i, 2, 20, NET_COLOR);
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocityX *= -1;
    ball.velocityY = 7 * (Math.random() * 2 - 1);
}

function draw() {
    // Clear canvas
    drawRect(0, 0, canvas.width, canvas.height, "#000");
    drawNet();
    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(ai.x, ai.y, ai.width, ai.height, ai.color);
    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, BALL_COLOR);
}

function update() {
    // Move ball
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Top and bottom wall collision
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.velocityY *= -1;
    } else if (ball.y + ball.radius > canvas.height) {
        ball.y = canvas.height - ball.radius;
        ball.velocityY *= -1;
    }

    // Paddle collision detection
    let hitPaddle = false;
    // Player paddle
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.x - ball.radius > player.x &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        hitPaddle = true;
        ball.x = player.x + player.width + ball.radius; // Prevent sticking
        ball.velocityX *= -1;
        // Add angle based on position hit
        let collidePoint = (ball.y - (player.y + player.height / 2)) / (player.height / 2);
        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = 1;
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);
    }
    // AI paddle
    else if (
        ball.x + ball.radius > ai.x &&
        ball.x + ball.radius < ai.x + ai.width &&
        ball.y > ai.y &&
        ball.y < ai.y + ai.height
    ) {
        hitPaddle = true;
        ball.x = ai.x - ball.radius; // Prevent sticking
        ball.velocityX *= -1;
        // Add angle based on position hit
        let collidePoint = (ball.y - (ai.y + ai.height / 2)) / (ai.height / 2);
        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = -1;
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);
    }

    // Score check
    if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
        resetBall();
    }

    // AI Movement (simple follow)
    let aiCenter = ai.y + ai.height / 2;
    if (ball.y > aiCenter + 20) {
        ai.y += ai.speed;
    } else if (ball.y < aiCenter - 20) {
        ai.y -= ai.speed;
    }
    // Prevent AI paddle from going out of bounds
    ai.y = Math.max(0, Math.min(canvas.height - ai.height, ai.y));
}

// Player paddle control with mouse
canvas.addEventListener('mousemove', function(evt) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = evt.clientY - rect.top;
    player.y = mouseY - player.height / 2;
    // Prevent paddle from going out of bounds
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
});

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
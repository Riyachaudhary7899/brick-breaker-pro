const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ================= SOUND =================
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playBeep(freq, duration) {
    if (!audioCtx) return;

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.frequency.value = freq;
    oscillator.type = "square";

    oscillator.start();

    gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
        0.00001,
        audioCtx.currentTime + duration
    );

    oscillator.stop(audioCtx.currentTime + duration);
}

canvas.addEventListener("click", initAudio, { once: true });

// ================= PARTICLES =================
let particles = [];

function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            radius: Math.random() * 3 + 2,
            color: color,
            speedX: (Math.random() - 0.5) * 4,
            speedY: (Math.random() - 0.5) * 4,
            life: 30
        });
    }
}

function updateParticles() {
    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.closePath();
    }

    particles = particles.filter(p => p.life > 0);
}

// ================= BALL =================
let ballRadius = 8;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 3;
let dy = -3;

// ================= PADDLE =================
let paddleHeight = 10;
let paddleWidth = 80;
let paddleX = (canvas.width - paddleWidth) / 2;

// ================= GAME STATS =================
let score = 0;
let lives = 3;
let level = 1;

// ================= CONTROLS =================
let rightPressed = false;
let leftPressed = false;

document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") rightPressed = true;
    if (e.key === "ArrowLeft") leftPressed = true;
});
document.addEventListener("keyup", e => {
    if (e.key === "ArrowRight") rightPressed = false;
    if (e.key === "ArrowLeft") leftPressed = false;
});

canvas.addEventListener("touchmove", function(e) {
    let rect = canvas.getBoundingClientRect();
    let touchX = e.touches[0].clientX - rect.left;
    paddleX = touchX - paddleWidth / 2;
});

// ================= BRICKS =================
let brickRowCount = 3;
let brickColumnCount = 6;
let brickWidth = 55;
let brickHeight = 15;
let brickPadding = 10;
let brickOffsetTop = 30;
let brickOffsetLeft = 30;

let bricks = [];

function createBricks() {
    bricks = [];
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            let color = `hsl(${Math.random() * 360}, 70%, 50%)`;
            bricks[c][r] = { x: 0, y: 0, status: 1, color: color };
        }
    }
}

createBricks();

// ================= COLLISION =================
function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if (b.status === 1) {
                if (
                    x > b.x &&
                    x < b.x + brickWidth &&
                    y > b.y &&
                    y < b.y + brickHeight
                ) {
                    dy = -dy;
                    b.status = 0;
                    score++;
                    playBeep(600, 0.1);

                    createExplosion(b.x + brickWidth / 2, b.y + brickHeight / 2, b.color);

                    if (score === brickRowCount * brickColumnCount) {
                        level++;
                        brickRowCount++;
                        score = 0;
                        dx += 0.5;
                        dy -= 0.5;
                        createBricks();
                        alert("Level Up 🚀");
                    }
                }
            }
        }
    }
}

// ================= DRAW =================
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                let brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                let brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;

                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                ctx.fillStyle = bricks[c][r].color;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawStats() {
    ctx.font = "14px Arial";
    ctx.fillStyle = "white";
    ctx.fillText("Score: " + score, 8, 20);
    ctx.fillText("Lives: " + lives, 200, 20);
    ctx.fillText("Level: " + level, 380, 20);
}

function resetBall() {
    x = canvas.width / 2;
    y = canvas.height - 30;
    dx = 3;
    dy = -3;
}

// ================= MAIN LOOP =================
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawBall();
    drawPaddle();
    drawStats();
    collisionDetection();
    updateParticles();

    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
        playBeep(400, 0.05);
    }

    if (y + dy < ballRadius) {
        dy = -dy;
        playBeep(400, 0.05);
    } else if (y + dy > canvas.height - ballRadius) {
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
            playBeep(300, 0.05);
        } else {
            lives--;
            playBeep(150, 0.5);
            if (!lives) {
                alert("GAME OVER 💀");
                document.location.reload();
            } else {
                resetBall();
            }
        }
    }

    if (rightPressed && paddleX < canvas.width - paddleWidth)
        paddleX += 6;
    if (leftPressed && paddleX > 0)
        paddleX -= 6;

    x += dx;
    y += dy;

    requestAnimationFrame(draw);
}

draw();

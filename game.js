const { ipcRenderer } = require("electron");

window.onload = () => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let gameState = "menu"; // menu | playing | paused | gameover

  // ===== IMAGES =====
  const bgImg = new Image(); bgImg.src = "assets/bg.jpg";
  const playerImg = new Image(); playerImg.src = "assets/player.png";
  const bubbleImg = new Image(); bubbleImg.src = "assets/bubble.png";
  const heartImg = new Image(); heartImg.src = "assets/heart.png";

  const btnStartImg = new Image(); btnStartImg.src = "assets/buttons/start.png";
  const btnPauseImg = new Image(); btnPauseImg.src = "assets/buttons/pause.png";
  const btnResumeImg = new Image(); btnResumeImg.src = "assets/buttons/resume.png";
  const btnNewGameImg = new Image(); btnNewGameImg.src = "assets/buttons/newgame.png";
  const btnExitImg = new Image(); btnExitImg.src = "assets/buttons/exit.png";

  // ===== SOUNDS =====
  const bgMusic = new Audio("assets/sounds/game-bg-music.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.35;

  const sndClick = new Audio("assets/sounds/click.mp3");
  const sndStart = new Audio("assets/sounds/start.mp3");
  const sndCatch = new Audio("assets/sounds/catch.mp3");
  const sndGameOver = new Audio("assets/sounds/gameover.mp3");

  // ===== PLAYER =====
  const player = { x: 560, y: 520, w: 140, h: 140, speed: 8 };

  // ===== BUBBLE =====
  let bubble = { x: 300, y: -60, size: 60, speed: 4 };

  let score = 0;
  let lives = 5;

  // ===== BUTTON OBJECTS =====
  const startBtn = {};
  const pauseBtn = { x: canvas.width - 70, y: 20, w: 50, h: 50 };
  const resumeBtn = {};
  const newGameBtn = {};
  const exitBtn = {};

  // ===== INPUT =====
  document.addEventListener("keydown", e => {
    if (gameState === "playing") {
      if (e.key === "ArrowLeft" && player.x > 0) player.x -= player.speed;
      if (e.key === "ArrowRight" && player.x < canvas.width - player.w)
        player.x += player.speed;
    }
  });

  canvas.addEventListener("click", e => {
    const r = canvas.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;

    if (gameState === "menu" && inside(mx, my, startBtn)) {
      sndClick.play();
      sndStart.play();
      bgMusic.play();
      resetGame();
      gameState = "playing";
    }

    if (gameState === "playing" && inside(mx, my, pauseBtn)) {
      sndClick.play();
      gameState = "paused";
    }

    if (gameState === "paused") {
      if (inside(mx, my, resumeBtn)) {
        sndClick.play();
        gameState = "playing";
      }
      if (inside(mx, my, exitBtn)) {
        sndClick.play();
        ipcRenderer.send("exit-game");
      }
    }

    if (gameState === "gameover") {
      if (inside(mx, my, newGameBtn)) {
        sndClick.play();
        sndStart.play();
        resetGame();
        gameState = "playing";
      }
      if (inside(mx, my, exitBtn)) {
        sndClick.play();
        ipcRenderer.send("exit-game");
      }
    }
  });

  function inside(x, y, b) {
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  }

  function resetBubble() {
    bubble.y = -60;
    bubble.x = Math.random() * (canvas.width - bubble.size);
  }

  function resetGame() {
    score = 0;
    lives = 5;
    resetBubble();
  }

  function drawLives() {
    for (let i = 0; i < lives; i++) {
      ctx.drawImage(heartImg, 20 + i * 40, 20, 32, 32);
    }
  }

  function drawPixelButton(img, btn, cx, cy, scale) {
    const w = img.width * scale;
    const h = img.height * scale;
    btn.x = cx - w / 2;
    btn.y = cy - h / 2;
    btn.w = w;
    btn.h = h;
    ctx.drawImage(img, btn.x, btn.y, w, h);
  }

  // ===== GAME LOOP =====
  function loop() {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

    if (gameState === "menu") {
      ctx.fillStyle = "#fff";
      ctx.font = "56px Arial";
      ctx.fillText("Kitty Bubble Bloom 🐱🎀", 360, 260);
      drawPixelButton(btnStartImg, startBtn, canvas.width / 2, 350, 0.8);
    }

    if (gameState === "playing") {
      bubble.y += bubble.speed;

      ctx.drawImage(bubbleImg, bubble.x, bubble.y, bubble.size, bubble.size);
      ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);

      if (
        bubble.x < player.x + player.w &&
        bubble.x + bubble.size > player.x &&
        bubble.y < player.y + player.h &&
        bubble.y + bubble.size > player.y
      ) {
        sndCatch.play();
        score++;
        resetBubble();
      }

      if (bubble.y > canvas.height) {
        lives--;
        resetBubble();
        if (lives === 0) {
          sndGameOver.play();
          gameState = "gameover";
        }
      }

      drawLives();

      // SCORE
      ctx.fillStyle = "#fff";
      ctx.font = "26px Arial";
      ctx.fillText(`Score: ${score}`, canvas.width - 180, 40);

      ctx.drawImage(btnPauseImg, pauseBtn.x, pauseBtn.y, pauseBtn.w, pauseBtn.h);
    }

    if (gameState === "paused") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#fff";
      ctx.font = "56px Arial";
      ctx.fillText("GAME PAUSED", canvas.width / 2 - 180, 250);

      const gap = 140;

drawPixelButton(
  btnResumeImg,
  resumeBtn,
  canvas.width / 2 - gap,
  360,
  0.7
);

drawPixelButton(
  btnExitImg,
  exitBtn,
  canvas.width / 2 + gap,
  360,
  0.45
);

    }

    if (gameState === "gameover") {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#fff";
      ctx.font = "64px Arial";
      ctx.fillText("GAME OVER", canvas.width / 2 - 200, 230);

      drawPixelButton(btnNewGameImg, newGameBtn, canvas.width / 2, 340, 0.7);
      drawPixelButton(btnExitImg, exitBtn, canvas.width / 2, 420, 0.45);
    }

    requestAnimationFrame(loop);
  }

  const assets = [
    bgImg, playerImg, bubbleImg, heartImg,
    btnStartImg, btnPauseImg, btnResumeImg,
    btnNewGameImg, btnExitImg
  ];

  let loaded = 0;
  assets.forEach(img => img.onload = () => {
    loaded++;
    if (loaded === assets.length) loop();
  });
};

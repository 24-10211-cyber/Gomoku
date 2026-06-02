/**
 * CLASSIC OMOK - Traditional Wooden Edition
 * Game Engine and Heuristic AI (18x18 optimized)
 */

// Sound Effects Synthesizer using Web Audio API (Traditional Wood & Chime Sounds)
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.play('click');
    }
    return this.enabled;
  }

  play(type) {
    if (!this.enabled) return;
    this.init();
    
    const t = this.ctx.currentTime;
    
    switch (type) {
      case 'click': {
        // Classic acoustic wooden block touch
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(120, t + 0.05);
        
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.05);
        
        osc.start(t);
        osc.stop(t + 0.05);
        break;
      }
      case 'hover': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, t);
        
        gain.gain.setValueAtTime(0.015, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.025);
        
        osc.start(t);
        osc.stop(t + 0.025);
        break;
      }
      case 'place-user':
      case 'place-cpu': {
        // Synthesis of a real Baduk stone clacking on a wooden table
        const playImpact = (time, volume) => {
          // Sharp transient click
          const clickOsc = this.ctx.createOscillator();
          const clickGain = this.ctx.createGain();
          clickOsc.type = 'sine';
          clickOsc.frequency.setValueAtTime(1800, time);
          clickOsc.frequency.exponentialRampToValueAtTime(200, time + 0.012);
          clickOsc.connect(clickGain);
          clickGain.connect(this.ctx.destination);
          clickGain.gain.setValueAtTime(volume * 0.12, time);
          clickGain.gain.linearRampToValueAtTime(0.001, time + 0.012);
          clickOsc.start(time);
          clickOsc.stop(time + 0.012);

          // Deep wooden resonance of the board
          const boardOsc = this.ctx.createOscillator();
          const boardGain = this.ctx.createGain();
          boardOsc.type = 'triangle';
          boardOsc.frequency.setValueAtTime(390, time);
          boardOsc.frequency.exponentialRampToValueAtTime(150, time + 0.07);
          
          // Low-pass filter to warm up the sound
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, time);
          
          boardOsc.connect(filter);
          filter.connect(boardGain);
          boardGain.connect(this.ctx.destination);
          
          boardGain.gain.setValueAtTime(volume * 0.28, time);
          boardGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
          
          boardOsc.start(time);
          boardOsc.stop(time + 0.07);
        };
        
        // Double clack to simulate the stone bounce/settling
        playImpact(t, 1.0);
        playImpact(t + 0.032, 0.28);
        break;
      }
      case 'win': {
        // Elegant traditional pentatonic chime arpeggio (A4, C5, D5, E5, G5, A5)
        const arpeggio = [440.00, 523.25, 587.33, 659.25, 783.99, 880.00];
        arpeggio.forEach((freq, index) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + index * 0.11);
          
          // Natural string vibrato
          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          lfo.frequency.value = 5.5; // 5.5Hz modulation
          lfoGain.gain.value = 6;   // frequency sweep range
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          gain.gain.setValueAtTime(0.06, t + index * 0.11);
          gain.gain.linearRampToValueAtTime(0.06, t + index * 0.11 + 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, t + index * 0.11 + 0.45);
          
          lfo.start(t + index * 0.11);
          osc.start(t + index * 0.11);
          lfo.stop(t + index * 0.11 + 0.45);
          osc.stop(t + index * 0.11 + 0.45);
        });
        break;
      }
      case 'lose': {
        // Deep resonance of a temple bell fading out (Low G2, D3, G3)
        const bellNotes = [98.00, 146.83, 196.00];
        bellNotes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          // Sawtooth filtered to sound like a metal bell gong
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);
          
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(180, t);
          
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          
          gain.gain.setValueAtTime(0.12 - (idx * 0.02), t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
          
          osc.start(t);
          osc.stop(t + 1.8);
        });
        break;
      }
    }
  }
}

// Canvas Particle Manager for Result screen (Gold Dust / Ink Bleeding)
class ParticleManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.active = false;
    this.animationFrameId = null;
    
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (this.canvas) {
      this.canvas.width = this.canvas.parentElement.clientWidth;
      this.canvas.height = this.canvas.parentElement.clientHeight;
    }
  }

  start(winner) {
    this.active = true;
    this.resize();
    this.particles = [];
    
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    if (winner === 'user') {
      // Golden leaf / Cherry blossom petals falling for Victory
      const colors = ['#e2a44f', '#f5d19c', '#ffffff', '#ffd700', '#dfb175'];
      for (let i = 0; i < 100; i++) {
        this.particles.push({
          type: 'gold',
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height - 200,
          r: Math.random() * 4 + 3,
          color: colors[Math.floor(Math.random() * colors.length)],
          swingAngle: Math.random() * 360,
          swingSpeed: Math.random() * 0.04 + 0.02,
          vy: Math.random() * 1.5 + 1.2,
          vx: Math.random() * 1 - 0.5
        });
      }
    } else {
      // Ink droplets sliding down / spreading for Defeat (Oriental calligraphy style)
      for (let i = 0; i < 40; i++) {
        this.particles.push({
          type: 'ink',
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height - 100,
          r: Math.random() * 8 + 4,
          maxRadius: Math.random() * 20 + 15,
          vy: Math.random() * 2 + 1.5,
          vx: Math.random() * 0.6 - 0.3,
          alpha: Math.random() * 0.4 + 0.3,
          fadeSpeed: Math.random() * 0.003 + 0.001
        });
      }
    }
    
    this.animate();
  }

  stop() {
    this.active = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  animate() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach(p => {
      if (p.type === 'gold') {
        // Gentle swaying float
        p.swingAngle += p.swingSpeed;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.swingAngle) * 0.6;
        
        if (p.y > this.canvas.height) {
          p.y = -10;
          p.x = Math.random() * this.canvas.width;
        }

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.shadowColor = '#e2a44f';
        this.ctx.shadowBlur = 4;
        this.ctx.fill();
        this.ctx.shadowBlur = 0; // reset
      } else {
        // Ink splatter bleed
        p.y += p.vy;
        p.x += p.vx;
        p.r += 0.08; // expand slightly as it bleeds
        p.alpha -= p.fadeSpeed;

        if (p.r > p.maxRadius || p.alpha <= 0) {
          p.y = -30;
          p.x = Math.random() * this.canvas.width;
          p.r = Math.random() * 8 + 4;
          p.alpha = Math.random() * 0.4 + 0.3;
        }

        // Draw soft bleeding ink circles
        const grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, `rgba(26, 17, 10, ${p.alpha})`);
        grad.addColorStop(0.7, `rgba(18, 11, 6, ${p.alpha * 0.5})`);
        grad.addColorStop(1, 'rgba(18, 11, 6, 0)');
        
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = grad;
        this.ctx.fill();
      }
    });

    if (this.active) {
      this.animationFrameId = requestAnimationFrame(() => this.animate());
    }
  }
}

// Game Controller
class OmokGame {
  constructor() {
    this.BOARD_SIZE = 18;
    this.board = Array(this.BOARD_SIZE).fill(null).map(() => Array(this.BOARD_SIZE).fill(0));
    
    this.currentPlayer = 1; // 1 = User (White Stone), 2 = CPU (Black Stone)
    this.gameActive = false;
    this.moveCount = 0;
    this.startTime = null;
    this.timerInterval = null;
    
    // Managers
    this.sounds = new SoundEffects();
    this.particles = new ParticleManager('confetti-canvas');
    
    // Cache DOM
    this.screens = {
      intro: document.getElementById('intro-screen'),
      game: document.getElementById('game-screen'),
      result: document.getElementById('result-screen')
    };
    
    this.dom = {
      board: document.getElementById('omok-board'),
      startBtn: document.getElementById('start-btn'),
      audioBtn: document.getElementById('audio-toggle-btn'),
      resetBtn: document.getElementById('reset-btn'),
      menuBtn: document.getElementById('menu-btn'),
      playAgainBtn: document.getElementById('play-again-btn'),
      exitBtn: document.getElementById('exit-btn'),
      
      statusMsg: document.getElementById('status-message'),
      moveCounter: document.getElementById('move-counter'),
      timer: document.getElementById('game-timer'),
      
      userCard: document.getElementById('player-user-card'),
      cpuCard: document.getElementById('player-cpu-card'),
      
      resultTitle: document.getElementById('result-title'),
      resultSubtitle: document.getElementById('result-subtitle'),
      resultMoves: document.getElementById('result-moves'),
      resultTime: document.getElementById('result-time'),
      resultWinner: document.getElementById('result-winner'),
      resultGlow: document.getElementById('result-glow')
    };

    this.bindEvents();
  }

  bindEvents() {
    // Screen transitions
    this.dom.startBtn.addEventListener('click', () => {
      this.sounds.play('click');
      this.startGame();
    });
    
    this.dom.resetBtn.addEventListener('click', () => {
      this.sounds.play('click');
      this.startGame();
    });

    this.dom.menuBtn.addEventListener('click', () => {
      this.sounds.play('click');
      this.showScreen('intro');
    });

    this.dom.playAgainBtn.addEventListener('click', () => {
      this.sounds.play('click');
      this.startGame();
    });

    this.dom.exitBtn.addEventListener('click', () => {
      this.sounds.play('click');
      this.showScreen('intro');
    });

    // Audio button toggle
    this.dom.audioBtn.addEventListener('click', () => {
      const enabled = this.sounds.toggle();
      const icon = this.dom.audioBtn.querySelector('i');
      if (enabled) {
        icon.className = 'fas fa-volume-up';
        this.dom.audioBtn.title = '음소거';
      } else {
        icon.className = 'fas fa-volume-mute';
        this.dom.audioBtn.title = '음소거 해제';
      }
    });

    // Setup global sound trigger on screen clicks (to initialize web audio context)
    document.addEventListener('click', () => {
      this.sounds.init();
    }, { once: true });
  }

  showScreen(screenName) {
    // Hide all
    Object.keys(this.screens).forEach(key => {
      this.screens[key].classList.remove('active');
    });
    
    // Stop particles
    this.particles.stop();
    
    // Stop timers
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    
    // Show requested
    setTimeout(() => {
      this.screens[screenName].classList.add('active');
    }, 100);
  }

  startGame() {
    this.board = Array(this.BOARD_SIZE).fill(null).map(() => Array(this.BOARD_SIZE).fill(0));
    this.currentPlayer = 1;
    this.gameActive = true;
    this.moveCount = 0;
    
    // DOM resets
    this.dom.moveCounter.textContent = '00';
    this.dom.timer.textContent = '00:00';
    this.dom.statusMsg.textContent = '사용자 차례 (YOUR TURN)';
    
    this.dom.userCard.classList.add('active-turn');
    this.dom.cpuCard.classList.remove('active-turn');
    this.dom.board.classList.remove('cpu-thinking');
    this.dom.board.className = 'board player-turn-white'; // User hover is white ghost stone
    
    this.buildBoard();
    this.showScreen('game');
    
    // Start timers
    this.startTime = Date.now();
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => this.updateTimer(), 1000);
  }

  updateTimer() {
    if (!this.gameActive) return;
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    this.dom.timer.textContent = `${m}:${s}`;
  }

  getElapsedTimeString() {
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  buildBoard() {
    this.dom.board.innerHTML = '';
    
    // Star points on an 18x18 board (9 intersections: at r/c = 3, 8, 14)
    const starPoints = [
      { r: 3, c: 3 }, { r: 3, c: 8 }, { r: 3, c: 14 },
      { r: 8, c: 3 }, { r: 8, c: 8 }, { r: 8, c: 14 },
      { r: 14, c: 3 }, { r: 14, c: 8 }, { r: 14, c: 14 }
    ];

    for (let r = 0; r < this.BOARD_SIZE; r++) {
      for (let c = 0; c < this.BOARD_SIZE; c++) {
        const cell = document.createElement('div');
        cell.classList.add('cell', 'empty');
        cell.dataset.row = r;
        cell.dataset.col = c;
        
        // Border row/col styles for alignment
        if (r === 0) cell.classList.add('top-row');
        if (r === this.BOARD_SIZE - 1) cell.classList.add('bottom-row');
        if (c === 0) cell.classList.add('left-col');
        if (c === this.BOARD_SIZE - 1) cell.classList.add('right-col');
        
        // Add star points
        const isStar = starPoints.some(p => p.r === r && p.c === c);
        if (isStar) {
          const dot = document.createElement('div');
          dot.classList.add('hoshi-dot');
          cell.appendChild(dot);
        }

        // Ghost stone for hover indicator
        const ghost = document.createElement('div');
        ghost.classList.add('ghost-stone');
        cell.appendChild(ghost);
        
        // Listeners
        cell.addEventListener('click', (e) => this.handleCellClick(r, c));
        cell.addEventListener('mouseenter', () => {
          if (this.gameActive && this.currentPlayer === 1 && this.board[r][c] === 0) {
            this.sounds.play('hover');
          }
        });

        this.dom.board.appendChild(cell);
      }
    }
  }

  handleCellClick(r, c) {
    if (!this.gameActive || this.currentPlayer !== 1) return;
    if (this.board[r][c] !== 0) return;

    this.placeStone(r, c, 1);
  }

  placeStone(r, c, player) {
    this.board[r][c] = player;
    this.moveCount++;
    this.dom.moveCounter.textContent = String(this.moveCount).padStart(2, '0');
    
    // Find DOM cell and render stone
    const index = r * this.BOARD_SIZE + c;
    const cell = this.dom.board.children[index];
    cell.classList.remove('empty');
    
    const stone = document.createElement('div');
    stone.classList.add('stone');
    stone.classList.add(player === 1 ? 'blue' : 'pink'); // blue class maps to White Stone, pink class to Black Stone in traditional CSS
    cell.appendChild(stone);

    // Audio
    this.sounds.play(player === 1 ? 'place-user' : 'place-cpu');

    // Win check
    const winningLine = this.checkWin(r, c, player);
    if (winningLine) {
      this.endGame(player, winningLine);
      return;
    }

    // Draw check
    if (this.moveCount === this.BOARD_SIZE * this.BOARD_SIZE) {
      this.endGame(0, null);
      return;
    }

    // Change turn
    this.currentPlayer = player === 1 ? 2 : 1;
    this.updateTurnUI();

    if (this.currentPlayer === 2) {
      this.triggerCpuTurn();
    }
  }

  updateTurnUI() {
    if (this.currentPlayer === 1) {
      this.dom.statusMsg.textContent = '사용자 차례 (YOUR TURN)';
      this.dom.userCard.classList.add('active-turn');
      this.dom.cpuCard.classList.remove('active-turn');
      this.dom.board.className = 'board player-turn-white';
    } else {
      this.dom.statusMsg.textContent = '인공지능 생각 중 (CPU THINKING...)';
      this.dom.userCard.classList.remove('active-turn');
      this.dom.cpuCard.classList.add('active-turn');
      this.dom.board.className = 'board player-turn-black cpu-thinking';
    }
  }

  triggerCpuTurn() {
    // Artificial delay to make it feel natural
    const delay = Math.random() * 400 + 600;
    setTimeout(() => {
      if (!this.gameActive) return;
      const move = this.getBestCpuMove();
      if (move) {
        this.placeStone(move.r, move.c, 2);
      }
    }, delay);
  }

  // Winning verification logic
  checkWin(r, c, color) {
    const directions = [
      { dr: 0, dc: 1 },  // Horizontal
      { dr: 1, dc: 0 },  // Vertical
      { dr: 1, dc: 1 },  // Diagonal down-right
      { dr: -1, dc: 1 }  // Diagonal up-right
    ];

    for (let i = 0; i < directions.length; i++) {
      const { dr, dc } = directions[i];
      let line = [{ r, c }];

      // Count positive direction
      let step = 1;
      while (true) {
        const nr = r + step * dr;
        const nc = c + step * dc;
        if (this.isValidCell(nr, nc) && this.board[nr][nc] === color) {
          line.push({ r: nr, c: nc });
          step++;
        } else {
          break;
        }
      }

      // Count negative direction
      step = 1;
      while (true) {
        const nr = r - step * dr;
        const nc = c - step * dc;
        if (this.isValidCell(nr, nc) && this.board[nr][nc] === color) {
          line.push({ r: nr, c: nc });
          step++;
        } else {
          break;
        }
      }

      if (line.length >= 5) {
        return line;
      }
    }
    return null;
  }

  isValidCell(r, c) {
    return r >= 0 && r < this.BOARD_SIZE && c >= 0 && c < this.BOARD_SIZE;
  }

  // Optimized Heuristic-based Gomoku AI Engine for 18x18
  getBestCpuMove() {
    let bestScore = -Infinity;
    let candidates = [];
    
    // Optimization check: If the board is completely empty, choose the center (indices 8,8 or 9,9)
    if (this.moveCount === 0) {
      return { r: Math.floor(this.BOARD_SIZE / 2), c: Math.floor(this.BOARD_SIZE / 2) };
    }

    // Evaluate potential cells
    for (let r = 0; r < this.BOARD_SIZE; r++) {
      for (let c = 0; c < this.BOARD_SIZE; c++) {
        if (this.board[r][c] !== 0) continue;

        // CRITICAL OPTIMIZATION: Only evaluate empty spots that are within 2 steps of an existing stone.
        // This eliminates useless, isolated far corner coordinates and makes AI calculation instantaneous.
        let hasNeighbor = false;
        for (let dr = -2; dr <= 2 && !hasNeighbor; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (this.isValidCell(nr, nc) && this.board[nr][nc] !== 0) {
              hasNeighbor = true;
              break;
            }
          }
        }
        if (!hasNeighbor) continue;

        let score = this.evaluateCell(r, c);

        // Center bias (Stones near center get a small boost, center of 18x18 is 8.5)
        const distFromCenter = Math.max(Math.abs(r - 8.5), Math.abs(c - 8.5));
        score += (9 - distFromCenter) * 1.5;

        // Introduce a tiny random jitter to make patterns non-deterministic
        score += Math.random() * 0.05;

        if (score > bestScore) {
          bestScore = score;
          candidates = [{ r, c }];
        } else if (Math.abs(score - bestScore) < 0.0001) {
          candidates.push({ r, c });
        }
      }
    }

    // Pick one of the equal best moves randomly
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
    return null;
  }

  evaluateCell(r, c) {
    let totalScore = 0;

    const directions = [
      { dr: 0, dc: 1 },  // Horiz
      { dr: 1, dc: 0 },  // Vert
      { dr: 1, dc: 1 },  // Diag down-right
      { dr: -1, dc: 1 }  // Diag up-right
    ];

    // Check all 4 lines crossing the candidate spot
    for (let d = 0; d < directions.length; d++) {
      const { dr, dc } = directions[d];
      
      // In each direction, examine 5 consecutive windows that cover (r, c)
      // An offset of -4 to 0 represents the index of (r, c) in the 5-cell window
      for (let offset = -4; offset <= 0; offset++) {
        const sr = r + offset * dr;
        const sc = c + offset * dc;
        
        // Check if the entire 5-cell window is valid (inside boundaries)
        let validWindow = true;
        let userCount = 0;
        let cpuCount = 0;

        for (let k = 0; k < 5; k++) {
          const cr = sr + k * dr;
          const cc = sc + k * dc;
          
          if (!this.isValidCell(cr, cc)) {
            validWindow = false;
            break;
          }

          // Skip the target empty cell itself since it's the one we are evaluating
          if (cr === r && cc === c) continue;

          if (this.board[cr][cc] === 1) userCount++; // User = White
          if (this.board[cr][cc] === 2) cpuCount++;  // CPU = Black
        }

        if (!validWindow) continue;

        // Score this window based on Gomoku threat rules
        
        // 1. Offense (CPU owns this window, or it is empty)
        if (userCount === 0) {
          switch (cpuCount) {
            case 4: // Placing here creates 5 in a row (Immediate win!)
              totalScore += 100000;
              break;
            case 3: // Placing here creates 4 in a row (Active threat)
              totalScore += 12000;
              break;
            case 2: // Placing here creates 3 in a row
              totalScore += 600;
              break;
            case 1: // Placing here creates 2 in a row
              totalScore += 60;
              break;
            case 0: // Empty window
              totalScore += 2;
              break;
          }
        }
        
        // 2. Defense (Player owns this window, CPU needs to block)
        if (cpuCount === 0) {
          switch (userCount) {
            case 4: // Block Player's win
              totalScore += 80000;
              break;
            case 3: // Block Player's 4-in-a-row (very important)
              totalScore += 9000;
              break;
            case 2: // Block Player's 3-in-a-row
              totalScore += 400;
              break;
            case 1: // Block Player's 2-in-a-row
              totalScore += 25;
              break;
            case 0: // Empty window
              totalScore += 1;
              break;
          }
        }
      }
    }

    return totalScore;
  }

  endGame(winner, winningLine) {
    this.gameActive = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    
    this.dom.board.className = 'board cpu-thinking'; // Disable hovering/clicks

    // Highlight winning stones
    if (winningLine) {
      winningLine.forEach(pos => {
        const index = pos.r * this.BOARD_SIZE + pos.c;
        const cell = this.dom.board.children[index];
        const stone = cell.querySelector('.stone');
        if (stone) {
          stone.classList.add('winning-stone');
        }
      });
    }

    // Play outcome sound after short delay, then show result screen
    const winnerTag = winner === 1 ? 'user' : (winner === 2 ? 'cpu' : 'draw');
    
    setTimeout(() => {
      this.sounds.play(winner === 1 ? 'win' : (winner === 2 ? 'lose' : 'click'));
      
      // Update result screen values
      this.dom.resultMoves.textContent = String(this.moveCount).padStart(2, '0');
      this.dom.resultTime.textContent = this.getElapsedTimeString();
      
      if (winner === 1) {
        this.dom.resultTitle.textContent = '대국 승리';
        this.dom.resultTitle.className = 'result-title-text';
        this.dom.resultSubtitle.textContent = '인공지능을 꺾고 승리를 쟁취하셨습니다!';
        this.dom.resultWinner.textContent = '사용자 (백돌)';
        this.dom.resultWinner.className = 'r-val winner-white';
        this.dom.resultGlow.style.background = 'radial-gradient(circle, rgba(226, 164, 79, 0.25) 0%, transparent 70%)';
      } else if (winner === 2) {
        this.dom.resultTitle.textContent = '대국 패배';
        this.dom.resultTitle.className = 'result-title-text defeat';
        this.dom.resultSubtitle.textContent = '인공지능의 정교한 공격에 패배하였습니다.';
        this.dom.resultWinner.textContent = '인공지능 (흑돌)';
        this.dom.resultWinner.className = 'r-val winner-black';
        this.dom.resultGlow.style.background = 'radial-gradient(circle, rgba(18, 11, 6, 0.4) 0%, transparent 70%)';
      } else {
        this.dom.resultTitle.textContent = '무승부';
        this.dom.resultTitle.className = 'result-title-text';
        this.dom.resultSubtitle.textContent = '바둑판의 모든 교차로가 메워졌습니다.';
        this.dom.resultWinner.textContent = '무승부 (TIE)';
        this.dom.resultWinner.className = 'r-val';
        this.dom.resultGlow.style.background = 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)';
      }
      
      this.showScreen('result');
      this.particles.start(winnerTag);
      
    }, 1800);
  }
}

// Initialise on load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new OmokGame();
});

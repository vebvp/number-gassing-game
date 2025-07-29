// Enhanced Game State
let gameState = {
    targetNumber: 0,
    attempts: 0,
    playerName: '',
    gameActive: false,
    leaderboard: [],
    difficulty: 'medium',
    difficultyRange: { min: 1, max: 100 },
    startTime: 0,
    gameTimer: null,
    soundEnabled: true,
    particlesEnabled: true,
    animationsEnabled: true,
    currentTheme: 'default',
    achievements: [],
    hintsUsed: 0,
    totalGamesPlayed: 0,
    bestScore: Infinity
};

// DOM Elements
const landingPage = document.getElementById('landingPage');
const gameScreen = document.getElementById('gameScreen');
const leaderboardScreen = document.getElementById('leaderboardScreen');
const achievementsScreen = document.getElementById('achievementsScreen');
const playerNameInput = document.getElementById('playerName');
const startBtn = document.getElementById('startBtn');
const guessInput = document.getElementById('guessInput');
const guessBtn = document.getElementById('guessBtn');
const resetBtn = document.getElementById('resetBtn');
const showLeaderboardBtn = document.getElementById('showLeaderboardBtn');
const backToGameBtn = document.getElementById('backToGameBtn');
const clearLeaderboardBtn = document.getElementById('clearLeaderboardBtn');
const currentPlayerName = document.getElementById('currentPlayerName');
const attemptCount = document.getElementById('attemptCount');
const feedbackText = document.getElementById('feedbackText');
const feedbackBox = document.getElementById('feedbackBox');
const feedbackIcon = document.getElementById('feedbackIcon');
const leaderboardList = document.getElementById('leaderboardList');
const statusPopup = document.getElementById('statusPopup');
const statusText = document.getElementById('statusText');
const statusIcon = document.getElementById('statusIcon');
const achievementPopup = document.getElementById('achievementPopup');
const achievementTitle = document.getElementById('achievementTitle');
const achievementDesc = document.getElementById('achievementDesc');
const achievementsGrid = document.getElementById('achievementsGrid');
const gameTimer = document.getElementById('gameTimer');
const progressFill = document.getElementById('progressFill');
const rangeDisplay = document.getElementById('rangeDisplay');
const currentDifficulty = document.getElementById('currentDifficulty');
const hintSection = document.getElementById('hintSection');
const hintText = document.getElementById('hintText');
const hintBtn = document.getElementById('hintBtn');
const exportBtn = document.getElementById('exportBtn');
const particleContainer = document.getElementById('particleContainer');

// Floating Action Buttons
const soundToggle = document.querySelector('.fab-sound');
const themeToggle = document.querySelector('.fab-theme');
const achievementsBtn = document.querySelector('.fab-achievements');

// Difficulty Buttons
const difficultyButtons = document.querySelectorAll('.difficulty-btn');

// Leaderboard Filters
const filterButtons = document.querySelectorAll('.filter-btn');

// Achievement System
const achievements = [
    {
        id: 'first_win',
        title: 'First Victory',
        description: 'Win your first game',
        icon: 'fas fa-star',
        unlocked: false
    },
    {
        id: 'speed_demon',
        title: 'Speed Demon',
        description: 'Win in under 30 seconds',
        icon: 'fas fa-bolt',
        unlocked: false
    },
    {
        id: 'perfect_guess',
        title: 'Perfect Guess',
        description: 'Guess correctly on first try',
        icon: 'fas fa-bullseye',
        unlocked: false
    },
    {
        id: 'persistent',
        title: 'Persistent',
        description: 'Play 10 games',
        icon: 'fas fa-trophy',
        unlocked: false
    },
    {
        id: 'extreme_master',
        title: 'Extreme Master',
        description: 'Win on extreme difficulty',
        icon: 'fas fa-skull',
        unlocked: false
    },
    {
        id: 'hint_master',
        title: 'Hint Master',
        description: 'Win without using hints',
        icon: 'fas fa-lightbulb',
        unlocked: false
    },
    {
        id: 'under_5',
        title: 'Under 5',
        description: 'Win in 5 attempts or less',
        icon: 'fas fa-fire',
        unlocked: false
    },
    {
        id: 'all_difficulties',
        title: 'Master of All',
        description: 'Win on all difficulty levels',
        icon: 'fas fa-crown',
        unlocked: false
    }
];

// Initialize the game
document.addEventListener('DOMContentLoaded', function() {
    loadGameData();
    setupEventListeners();
    showScreen(landingPage);
    startParticleSystem();
    renderAchievements();
});

// Event Listeners
function setupEventListeners() {
    // Start game
    startBtn.addEventListener('click', startGame);
    playerNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            startGame();
        }
    });

    // Game interactions
    guessBtn.addEventListener('click', makeGuess);
    guessInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            makeGuess();
        }
    });

    // Navigation
    resetBtn.addEventListener('click', resetGame);
    showLeaderboardBtn.addEventListener('click', showLeaderboard);
    backToGameBtn.addEventListener('click', () => showScreen(gameScreen));
    clearLeaderboardBtn.addEventListener('click', clearLeaderboard);
    exportBtn.addEventListener('click', exportLeaderboard);
    hintBtn.addEventListener('click', giveHint);

    // Difficulty selection
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            difficultyButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            gameState.difficulty = this.dataset.difficulty;
            updateDifficultyRange();
        });
    });

    // Leaderboard filters
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderLeaderboard(this.dataset.filter);
        });
    });

    // Floating action buttons
    soundToggle.addEventListener('click', toggleSound);
    themeToggle.addEventListener('click', cycleTheme);
    achievementsBtn.addEventListener('click', showAchievements);

    // Achievement navigation
    document.getElementById('backFromAchievements').addEventListener('click', () => {
        showScreen(gameState.gameActive ? gameScreen : landingPage);
    });

    // Input validation
    guessInput.addEventListener('input', function() {
        const value = this.value;
        if (value && !isNaN(parseInt(value))) {
            const numValue = parseInt(value);
            if (numValue < gameState.difficultyRange.min) this.value = gameState.difficultyRange.min;
            if (numValue > gameState.difficultyRange.max) this.value = gameState.difficultyRange.max;
        }
    });
}

// Screen Management
function showScreen(screen) {
    // Hide all screens
    landingPage.classList.add('hidden');
    gameScreen.classList.add('hidden');
    leaderboardScreen.classList.add('hidden');
    achievementsScreen.classList.add('hidden');
    
    // Show target screen
    screen.classList.remove('hidden');
    screen.classList.add('fade-in');
    
    // Focus appropriate input
    if (screen === landingPage) {
        playerNameInput.focus();
    } else if (screen === gameScreen) {
        guessInput.focus();
    }
}

// Enhanced Game Functions
function startGame() {
    const name = playerNameInput.value.trim();
    
    if (!name) {
        showStatus('Please enter your name!', 'error', 'fas fa-exclamation-triangle');
        playerNameInput.focus();
        return;
    }
    
    if (name.length < 2) {
        showStatus('Name must be at least 2 characters!', 'error', 'fas fa-exclamation-triangle');
        playerNameInput.focus();
        return;
    }
    
    // Make sure difficulty range is set
    if (!gameState.difficultyRange) {
        updateDifficultyRange();
    }
    
    gameState.playerName = name;
    gameState.targetNumber = Math.floor(Math.random() * (gameState.difficultyRange.max - gameState.difficultyRange.min + 1)) + gameState.difficultyRange.min;
    gameState.attempts = 0;
    gameState.gameActive = true;
    gameState.startTime = Date.now();
    gameState.hintsUsed = 0;
    
    currentPlayerName.innerHTML = `<i class="fas fa-user"></i> ${name}`;
    attemptCount.textContent = '0';
    feedbackText.textContent = `I'm thinking of a number between ${gameState.difficultyRange.min} and ${gameState.difficultyRange.max}...`;
    feedbackIcon.innerHTML = '<i class="fas fa-question-circle"></i>';
    guessInput.value = '';
    guessInput.min = gameState.difficultyRange.min;
    guessInput.max = gameState.difficultyRange.max;
    guessInput.disabled = false;
    guessBtn.disabled = false;
    
    // Update UI
    updateDifficultyBadge();
    updateRangeDisplay();
    resetProgressBar();
    startGameTimer();
    
    showScreen(gameScreen);
    showStatus(`Welcome, ${name}! Game started on ${gameState.difficulty} difficulty!`, 'success', 'fas fa-rocket');
    
    if (gameState.soundEnabled) {
        playSound('start');
    }
}

function makeGuess() {
    console.log('makeGuess called, gameActive:', gameState.gameActive);
    if (!gameState.gameActive) return;
    
    const guessValue = guessInput.value.trim();
    console.log('Guess value:', guessValue);
    if (!guessValue) {
        showStatus('Please enter a number!', 'error', 'fas fa-exclamation-triangle');
        guessInput.focus();
        return;
    }
    
    const guess = parseInt(guessValue);
    console.log('Parsed guess:', guess, 'Range:', gameState.difficultyRange);
    if (isNaN(guess) || guess < gameState.difficultyRange.min || guess > gameState.difficultyRange.max) {
        showStatus(`Please enter a valid number between ${gameState.difficultyRange.min} and ${gameState.difficultyRange.max}!`, 'error', 'fas fa-exclamation-triangle');
        guessInput.focus();
        return;
    }
    
    gameState.attempts++;
    attemptCount.textContent = gameState.attempts;
    updateProgressBar();
    
    if (guess === gameState.targetNumber) {
        // Player won!
        const gameTime = Math.floor((Date.now() - gameState.startTime) / 1000);
        gameState.gameActive = false;
        gameState.totalGamesPlayed++;
        
        feedbackText.textContent = `🎉 Congratulations! You found the number ${gameState.targetNumber} in ${gameState.attempts} attempt${gameState.attempts === 1 ? '' : 's'}!`;
        feedbackIcon.innerHTML = '<i class="fas fa-trophy"></i>';
        feedbackBox.style.background = 'rgba(76, 175, 80, 0.2)';
        feedbackBox.style.borderColor = 'rgba(76, 175, 80, 0.4)';
        
        // Add to leaderboard
        addToLeaderboard(gameState.playerName, gameState.attempts, gameState.difficulty, gameTime);
        
        // Check achievements
        checkAchievements(gameTime);
        
        // Celebrate!
        celebrateWin();
        
        // Disable guess input
        guessInput.disabled = true;
        guessBtn.disabled = true;
        
        // Stop timer
        stopGameTimer();
        
    } else {
        // Give hint
        const hint = guess < gameState.targetNumber ? 'Too low! Try a higher number.' : 'Too high! Try a lower number.';
        feedbackText.textContent = hint;
        feedbackIcon.innerHTML = guess < gameState.targetNumber ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>';
        
        // Visual feedback
        feedbackBox.style.background = guess < gameState.targetNumber ? 
            'rgba(255, 193, 7, 0.2)' : 'rgba(244, 67, 54, 0.2)';
        feedbackBox.style.borderColor = guess < gameState.targetNumber ? 
            'rgba(255, 193, 7, 0.4)' : 'rgba(244, 67, 54, 0.4)';
        
        // Reset after animation
        setTimeout(() => {
            feedbackBox.style.background = 'rgba(255, 255, 255, 0.1)';
            feedbackBox.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }, 1000);
        
        if (gameState.soundEnabled) {
            playSound('wrong');
        }
    }
    
    guessInput.value = '';
    guessInput.focus();
}

function giveHint() {
    if (!gameState.gameActive) return;
    
    gameState.hintsUsed++;
    const range = gameState.difficultyRange.max - gameState.difficultyRange.min;
    const midPoint = Math.floor((gameState.difficultyRange.min + gameState.difficultyRange.max) / 2);
    
    let hint = '';
    if (gameState.targetNumber <= midPoint) {
        hint = `The number is in the lower half (${gameState.difficultyRange.min}-${midPoint})`;
    } else {
        hint = `The number is in the upper half (${midPoint + 1}-${gameState.difficultyRange.max})`;
    }
    
    hintText.textContent = hint;
    hintSection.style.display = 'block';
    
    showStatus('Hint provided!', 'info', 'fas fa-lightbulb');
    
    if (gameState.soundEnabled) {
        playSound('hint');
    }
}

function updateDifficultyRange() {
    switch(gameState.difficulty) {
        case 'easy':
            gameState.difficultyRange = { min: 1, max: 50 };
            break;
        case 'medium':
            gameState.difficultyRange = { min: 1, max: 100 };
            break;
        case 'hard':
            gameState.difficultyRange = { min: 1, max: 200 };
            break;
        case 'extreme':
            gameState.difficultyRange = { min: 1, max: 500 };
            break;
    }
}

function updateDifficultyBadge() {
    const icons = {
        easy: 'fas fa-baby',
        medium: 'fas fa-user',
        hard: 'fas fa-fire',
        extreme: 'fas fa-skull'
    };
    
    const colors = {
        easy: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
        medium: 'linear-gradient(135deg, #2196F3 0%, #03A9F4 100%)',
        hard: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
        extreme: 'linear-gradient(135deg, #9C27B0 0%, #E91E63 100%)'
    };
    
    currentDifficulty.innerHTML = `<i class="${icons[gameState.difficulty]}"></i> ${gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1)}`;
    currentDifficulty.style.background = colors[gameState.difficulty];
}

function updateRangeDisplay() {
    rangeDisplay.textContent = `Range: ${gameState.difficultyRange.min}-${gameState.difficultyRange.max}`;
}

function updateProgressBar() {
    const maxAttempts = Math.ceil(Math.log2(gameState.difficultyRange.max - gameState.difficultyRange.min + 1)) + 2;
    const progress = Math.min((gameState.attempts / maxAttempts) * 100, 100);
    progressFill.style.width = `${progress}%`;
}

function resetProgressBar() {
    progressFill.style.width = '0%';
}

function startGameTimer() {
    gameState.gameTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        gameTimer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function stopGameTimer() {
    if (gameState.gameTimer) {
        clearInterval(gameState.gameTimer);
        gameState.gameTimer = null;
    }
}

function resetGame() {
    gameState.gameActive = false;
    stopGameTimer();
    showScreen(landingPage);
    playerNameInput.value = '';
    showStatus('Game reset! Enter your name to start a new game.', 'info', 'fas fa-redo');
}

// Enhanced Leaderboard Functions
function addToLeaderboard(name, attempts, difficulty, time) {
    const entry = {
        name: name,
        attempts: attempts,
        difficulty: difficulty,
        time: time,
        date: new Date().toLocaleDateString(),
        timestamp: Date.now()
    };
    
    gameState.leaderboard.push(entry);
    
    // Sort by attempts (ascending) and then by timestamp (ascending for ties)
    gameState.leaderboard.sort((a, b) => {
        if (a.attempts !== b.attempts) {
            return a.attempts - b.attempts;
        }
        return a.timestamp - b.timestamp;
    });
    
    // Keep only top 10 scores
    if (gameState.leaderboard.length > 10) {
        gameState.leaderboard = gameState.leaderboard.slice(0, 10);
    }
    
    saveGameData();
}

function showLeaderboard() {
    renderLeaderboard('all');
    showScreen(leaderboardScreen);
}

function renderLeaderboard(filter = 'all') {
    let filteredLeaderboard = gameState.leaderboard;
    
    if (filter !== 'all') {
        filteredLeaderboard = gameState.leaderboard.filter(entry => entry.difficulty === filter);
    }
    
    if (filteredLeaderboard.length === 0) {
        leaderboardList.innerHTML = `
            <div style="text-align: center; color: rgba(255, 255, 255, 0.7); padding: 40px;">
                <p style="font-size: 1.2rem; margin-bottom: 10px;">No scores yet!</p>
                <p>Be the first to play and set a record!</p>
            </div>
        `;
        return;
    }
    
    leaderboardList.innerHTML = filteredLeaderboard.map((entry, index) => {
        const rank = index + 1;
        const rankEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
        
        const difficultyIcons = {
            easy: 'fas fa-baby',
            medium: 'fas fa-user',
            hard: 'fas fa-fire',
            extreme: 'fas fa-skull'
        };
        
        return `
            <div class="leaderboard-entry">
                <span class="entry-rank">${rankEmoji}</span>
                <span class="entry-name">${entry.name}</span>
                <span class="entry-score">${entry.attempts} attempt${entry.attempts === 1 ? '' : 's'}</span>
                <span class="entry-difficulty"><i class="${difficultyIcons[entry.difficulty]}"></i> ${entry.difficulty}</span>
                <span class="entry-time">${Math.floor(entry.time / 60)}:${(entry.time % 60).toString().padStart(2, '0')}</span>
                <span class="entry-date">${entry.date}</span>
            </div>
        `;
    }).join('');
}

function clearLeaderboard() {
    if (confirm('Are you sure you want to clear the leaderboard? This action cannot be undone.')) {
        gameState.leaderboard = [];
        saveGameData();
        renderLeaderboard();
        showStatus('Leaderboard cleared!', 'info', 'fas fa-trash');
    }
}

function exportLeaderboard() {
    const dataStr = JSON.stringify(gameState.leaderboard, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'number-game-leaderboard.json';
    link.click();
    URL.revokeObjectURL(url);
    showStatus('Leaderboard exported!', 'success', 'fas fa-download');
}

// Achievement System
function checkAchievements(gameTime) {
    const newAchievements = [];
    
    // First Victory
    if (gameState.totalGamesPlayed === 1) {
        unlockAchievement('first_win');
        newAchievements.push('First Victory');
    }
    
    // Speed Demon
    if (gameTime < 30) {
        unlockAchievement('speed_demon');
        newAchievements.push('Speed Demon');
    }
    
    // Perfect Guess
    if (gameState.attempts === 1) {
        unlockAchievement('perfect_guess');
        newAchievements.push('Perfect Guess');
    }
    
    // Persistent
    if (gameState.totalGamesPlayed >= 10) {
        unlockAchievement('persistent');
        newAchievements.push('Persistent');
    }
    
    // Extreme Master
    if (gameState.difficulty === 'extreme') {
        unlockAchievement('extreme_master');
        newAchievements.push('Extreme Master');
    }
    
    // Hint Master
    if (gameState.hintsUsed === 0) {
        unlockAchievement('hint_master');
        newAchievements.push('Hint Master');
    }
    
    // Under 5
    if (gameState.attempts <= 5) {
        unlockAchievement('under_5');
        newAchievements.push('Under 5');
    }
    
    // Show achievement popup for new achievements
    if (newAchievements.length > 0) {
        setTimeout(() => {
            showAchievementPopup(newAchievements[0]);
        }, 1000);
    }
}

function unlockAchievement(achievementId) {
    const achievement = achievements.find(a => a.id === achievementId);
    if (achievement && !achievement.unlocked) {
        achievement.unlocked = true;
        gameState.achievements.push(achievementId);
        saveGameData();
    }
}

function showAchievementPopup(achievementName) {
    achievementTitle.textContent = achievementName;
    achievementDesc.textContent = 'You\'ve earned a new achievement!';
    achievementPopup.classList.add('show');
    
    setTimeout(() => {
        achievementPopup.classList.remove('show');
    }, 3000);
}

function showAchievements() {
    renderAchievements();
    showScreen(achievementsScreen);
}

function renderAchievements() {
    achievementsGrid.innerHTML = achievements.map(achievement => {
        const isUnlocked = gameState.achievements.includes(achievement.id);
        return `
            <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">
                    <i class="${achievement.icon}"></i>
                </div>
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-desc">${achievement.description}</div>
            </div>
        `;
    }).join('');
}

// Sound System
function playSound(type) {
    if (!gameState.soundEnabled) return;
    
    // Create audio context for sound effects
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    switch(type) {
        case 'start':
            playTone(440, 0.3, 0.1); // A note
            break;
        case 'wrong':
            playTone(200, 0.2, 0.1); // Low note
            break;
        case 'win':
            playTone(523, 0.5, 0.1); // C note
            setTimeout(() => playTone(659, 0.5, 0.1), 100); // E note
            setTimeout(() => playTone(784, 0.5, 0.1), 200); // G note
            break;
        case 'hint':
            playTone(330, 0.2, 0.1); // E note
            break;
    }
}

function playTone(frequency, duration, volume) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    soundToggle.innerHTML = gameState.soundEnabled ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
    showStatus(`Sound ${gameState.soundEnabled ? 'enabled' : 'disabled'}`, 'info', 'fas fa-volume-up');
    saveGameData();
}

// Theme System
function cycleTheme() {
    const themes = ['default', 'dark', 'neon', 'sunset'];
    const currentIndex = themes.indexOf(gameState.currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    gameState.currentTheme = themes[nextIndex];
    
    document.body.className = gameState.currentTheme !== 'default' ? `theme-${gameState.currentTheme}` : '';
    showStatus(`Theme changed to ${gameState.currentTheme}`, 'info', 'fas fa-palette');
    saveGameData();
}

// Particle System
function startParticleSystem() {
    if (!gameState.particlesEnabled) return;
    
    setInterval(() => {
        if (gameState.particlesEnabled) {
            createParticle();
        }
    }, 200);
}

function createParticle() {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.animationDuration = (Math.random() * 2 + 2) + 's';
    particle.style.opacity = Math.random() * 0.5 + 0.3;
    
    particleContainer.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, 4000);
}

// Enhanced Status Popup Functions
function showStatus(message, type = 'info', icon = 'fas fa-info-circle') {
    statusText.textContent = message;
    statusIcon.innerHTML = `<i class="${icon}"></i>`;
    
    // Set color based on type
    const statusContent = statusPopup.querySelector('.status-content');
    statusContent.style.background = type === 'error' ? 'rgba(244, 67, 54, 0.95)' :
                                   type === 'success' ? 'rgba(76, 175, 80, 0.95)' :
                                   'rgba(255, 255, 255, 0.95)';
    
    statusText.style.color = type === 'error' || type === 'success' ? 'white' : '#333';
    
    // Show popup
    statusPopup.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        statusPopup.classList.remove('show');
    }, 3000);
}

// Enhanced Win Celebration
function celebrateWin() {
    addConfetti();
    showStatus('🎉 AMAZING! You won! 🎉', 'success', 'fas fa-trophy');
    
    if (gameState.soundEnabled) {
        playSound('win');
    }
}

// Enhanced Confetti
function addConfetti() {
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.background = `hsl(${Math.random() * 360}, 70%, 50%)`;
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.animation = 'fall 3s linear forwards';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }, i * 50);
    }
}

// Local Storage Functions
function saveGameData() {
    try {
        const gameData = {
            leaderboard: gameState.leaderboard,
            achievements: gameState.achievements,
            totalGamesPlayed: gameState.totalGamesPlayed,
            soundEnabled: gameState.soundEnabled,
            particlesEnabled: gameState.particlesEnabled,
            animationsEnabled: gameState.animationsEnabled,
            currentTheme: gameState.currentTheme
        };
        localStorage.setItem('numberGameData', JSON.stringify(gameData));
    } catch (error) {
        console.error('Failed to save game data:', error);
    }
}

function loadGameData() {
    try {
        const saved = localStorage.getItem('numberGameData');
        if (saved) {
            const gameData = JSON.parse(saved);
            gameState.leaderboard = gameData.leaderboard || [];
            gameState.achievements = gameData.achievements || [];
            gameState.totalGamesPlayed = gameData.totalGamesPlayed || 0;
            gameState.soundEnabled = gameData.soundEnabled !== undefined ? gameData.soundEnabled : true;
            gameState.particlesEnabled = gameData.particlesEnabled !== undefined ? gameData.particlesEnabled : true;
            gameState.animationsEnabled = gameData.animationsEnabled !== undefined ? gameData.animationsEnabled : true;
            gameState.currentTheme = gameData.currentTheme || 'default';
            
            // Apply theme
            if (gameState.currentTheme !== 'default') {
                document.body.className = `theme-${gameState.currentTheme}`;
            }
            
            // Update sound button
            soundToggle.innerHTML = gameState.soundEnabled ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
        }
    } catch (error) {
        console.error('Failed to load game data:', error);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to go back to game from leaderboard
    if (e.key === 'Escape' && !leaderboardScreen.classList.contains('hidden')) {
        showScreen(gameScreen);
    }
    
    // Ctrl+R to reset game
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        if (gameState.gameActive) {
            resetGame();
        }
    }
    
    // H key for hint
    if (e.key === 'h' && gameState.gameActive) {
        giveHint();
    }
});

// Prevent form submission on Enter key
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        e.preventDefault();
    }
});

// Add enhanced confetti animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
    
    .entry-difficulty, .entry-time {
        color: rgba(255, 255, 255, 0.7);
        font-size: 0.9rem;
        margin-left: 10px;
    }
    
    .entry-difficulty i {
        margin-right: 5px;
    }
`;
document.head.appendChild(style); 
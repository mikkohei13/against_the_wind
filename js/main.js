import { initInput } from './input.js';
import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const menu = document.getElementById('menu');
const winScreen = document.getElementById('win-screen');
const loseScreen = document.getElementById('lose-screen');
const startBtn = document.getElementById('start-btn');

initInput();
const game = new Game(canvas);

let running = false;
let lastTime = 0;
let lastSettings = { speedVariance: 'zero', directionVariance: 'zero', movingObstacles: 'none' };
const loseHeading = loseScreen.querySelector('h1');

document.querySelectorAll('.option-buttons').forEach((group) => {
    group.addEventListener('click', (e) => {
        const btn = e.target.closest('.option-btn');
        if (!btn) return;
        group.querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
    });
});

function readSettings() {
    const settings = {};
    document.querySelectorAll('.option-buttons').forEach((group) => {
        const key = group.dataset.option;
        const selected = group.querySelector('.option-btn.selected');
        settings[key] = selected ? selected.dataset.value : 'zero';
    });
    return settings;
}

function gameLoop(timestamp) {
    if (!running) return;

    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    game.update(dt);
    game.draw();

    if (game.won) {
        running = false;
        winScreen.querySelector('.end-score').textContent = `Coins: ${game.score}`;
        winScreen.classList.remove('hidden');
        const returnToMenu = () => {
            winScreen.classList.add('hidden');
            menu.classList.remove('hidden');
            window.removeEventListener('keydown', returnToMenu);
            window.removeEventListener('click', returnToMenu);
        };
        setTimeout(() => {
            window.addEventListener('keydown', returnToMenu, { once: true });
            window.addEventListener('click', returnToMenu, { once: true });
        }, 300);
        return;
    }

    if (game.lost) {
        running = false;
        loseHeading.textContent = game.loseReason === 'hit' ? 'Hit by Debris!' : 'You Fell Off!';
        loseScreen.querySelector('.end-score').textContent = '';
        loseScreen.classList.remove('hidden');
        const returnToMenu = () => {
            loseScreen.classList.add('hidden');
            menu.classList.remove('hidden');
            window.removeEventListener('keydown', returnToMenu);
            window.removeEventListener('click', returnToMenu);
        };
        setTimeout(() => {
            window.addEventListener('keydown', returnToMenu, { once: true });
            window.addEventListener('click', returnToMenu, { once: true });
        }, 300);
        return;
    }

    requestAnimationFrame(gameLoop);
}

function startGame() {
    lastSettings = readSettings();
    menu.classList.add('hidden');
    winScreen.classList.add('hidden');
    loseScreen.classList.add('hidden');
    game.start(lastSettings);
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);

import { Player } from './player.js';
import { generateObstacles, drawObstacles } from './obstacles.js';
import { MovingObstacles } from './moving-obstacles.js';
import { Wind } from './wind.js';

const AREA_WIDTH = 750;
const AREA_HEIGHT = Math.round(AREA_WIDTH * 1.25);
const FINISH_LINE_Y = AREA_HEIGHT - AREA_WIDTH;
const PLATFORM_WIDTH = Math.round(AREA_WIDTH * 0.1);
const PLATFORM_HEIGHT = 10;
const COIN_COUNT = 3;
const COIN_RADIUS = 10;
const COIN_MARGIN = 40;

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = AREA_WIDTH;
        this.canvas.height = AREA_HEIGHT;

        this.player = new Player(AREA_WIDTH, AREA_HEIGHT);
        this.wind = new Wind(AREA_WIDTH, AREA_HEIGHT);
        this.movingObstacles = new MovingObstacles(AREA_WIDTH, AREA_HEIGHT);
        this.obstacles = [];
        this.platform = null;
        this.solids = [];
        this.coins = [];
        this.score = 0;
        this.won = false;
        this.lost = false;
        this.loseReason = null;
    }

    start(settings = {}) {
        this.wind.configure(
            settings.speedVariance ?? 'zero',
            settings.directionVariance ?? 'zero'
        );
        this.movingObstacles.configure(settings.movingObstacles ?? 'none');
        console.log('Debris spawn rate:', this.movingObstacles.spawnRate);
        this.platform = this.generatePlatform();
        this.obstacles = generateObstacles(AREA_WIDTH, AREA_HEIGHT, FINISH_LINE_Y);
        this.solids = [this.platform, ...this.obstacles];
        this.player.reset(this.platform);
        this.coins = this.generateCoins();
        this.score = 0;
        this.won = false;
        this.lost = false;
        this.loseReason = null;
    }

    generatePlatform() {
        const x = Math.random() * (AREA_WIDTH - PLATFORM_WIDTH);
        const y = AREA_HEIGHT - PLATFORM_HEIGHT;
        return { x, y, width: PLATFORM_WIDTH, height: PLATFORM_HEIGHT };
    }

    generateCoins() {
        const coins = [];
        for (let i = 0; i < COIN_COUNT; i++) {
            const coin = this.generateSingleCoin();
            if (coin) coins.push(coin);
        }
        return coins;
    }

    generateSingleCoin() {
        const topY = FINISH_LINE_Y + COIN_MARGIN;
        const bottomY = AREA_HEIGHT - COIN_MARGIN;

        for (let attempts = 0; attempts < 100; attempts++) {
            const cx = COIN_RADIUS + Math.random() * (AREA_WIDTH - COIN_RADIUS * 2);
            const cy = topY + Math.random() * (bottomY - topY);

            const hitsObstacle = this.obstacles.some((obs) =>
                cx + COIN_RADIUS > obs.x && cx - COIN_RADIUS < obs.x + obs.width &&
                cy + COIN_RADIUS > obs.y && cy - COIN_RADIUS < obs.y + obs.height
            );
            const hitsPlatform =
                cx + COIN_RADIUS > this.platform.x && cx - COIN_RADIUS < this.platform.x + this.platform.width &&
                cy + COIN_RADIUS > this.platform.y && cy - COIN_RADIUS < this.platform.y + this.platform.height;

            if (!hitsObstacle && !hitsPlatform) {
                return { x: cx, y: cy };
            }
        }
        return null;
    }

    update(dt) {
        if (this.won || this.lost) return;

        this.wind.update(dt);
        this.movingObstacles.update(dt, this.wind.getForceX(), this.wind.getForceY(), FINISH_LINE_Y);
        this.player.update(dt, this.solids, this.wind.getForceX(), this.wind.getForceY());

        for (let i = this.coins.length - 1; i >= 0; i--) {
            const c = this.coins[i];
            const px = this.player.x + this.player.width / 2;
            const py = this.player.y + this.player.height / 2;
            const dx = px - c.x;
            const dy = py - c.y;
            if (dx * dx + dy * dy < (COIN_RADIUS + this.player.width / 2) ** 2) {
                this.coins.splice(i, 1);
                this.score++;
                this.movingObstacles.increaseSpawnRate(1.05);
                console.log('Debris spawn rate:', this.movingObstacles.spawnRate);
                const newCoin = this.generateSingleCoin();
                if (newCoin) this.coins.push(newCoin);
            }
        }

        if (this.player.y <= FINISH_LINE_Y) {
            this.won = true;
        } else if (this.movingObstacles.hitsPlayer(this.player)) {
            this.lost = true;
            this.loseReason = 'hit';
        } else if (this.player.hasFallenOff()) {
            this.lost = true;
            this.loseReason = 'fell';
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, AREA_WIDTH, AREA_HEIGHT);

        this.wind.draw(this.ctx);
        this.drawWinZone();
        this.drawPlatform();
        drawObstacles(this.ctx, this.obstacles);
        this.drawCoins();
        this.movingObstacles.draw(this.ctx);
        this.player.draw(this.ctx);
        this.drawScore();
    }

    drawPlatform() {
        const p = this.platform;
        if (!p) return;

        this.ctx.fillStyle = '#3a9a5c';
        this.ctx.fillRect(p.x, p.y, p.width, p.height);

        this.ctx.strokeStyle = '#5cbc7e';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.width - 1, p.height - 1);
    }

    drawCoins() {
        for (const c of this.coins) {
            this.ctx.beginPath();
            this.ctx.arc(c.x, c.y, COIN_RADIUS, 0, Math.PI * 2);
            this.ctx.fillStyle = '#ffd700';
            this.ctx.fill();
            this.ctx.strokeStyle = '#daa520';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }

    drawScore() {
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 18px "Segoe UI", sans-serif';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`Coins: ${this.score}`, AREA_WIDTH - 12, FINISH_LINE_Y + 24);
        this.ctx.textAlign = 'left';
    }

    drawWinZone() {
        this.ctx.strokeStyle = 'rgba(74, 158, 255, 0.3)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([8, 6]);
        this.ctx.beginPath();
        this.ctx.moveTo(0, FINISH_LINE_Y);
        this.ctx.lineTo(AREA_WIDTH, FINISH_LINE_Y);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
}

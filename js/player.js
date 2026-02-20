import { isKeyDown } from './input.js';

const PLAYER_SIZE = 40;
const PLAYER_SPEED = 200;

export class Player {
    constructor(areaWidth, areaHeight) {
        this.width = PLAYER_SIZE;
        this.height = PLAYER_SIZE;
        this.areaWidth = areaWidth;
        this.areaHeight = areaHeight;
        this.x = 0;
        this.y = 0;

        this.image = new Image();
        this.image.src = 'images/bird_50x50px.png';
    }

    reset(platform) {
        this.x = platform.x + (platform.width - this.width) / 2;
        this.y = platform.y - this.height;
    }

    update(dt, obstacles, windForceX, windForceY) {
        let dx = 0;
        let dy = 0;

        if (isKeyDown('ArrowLeft'))  dx -= 1;
        if (isKeyDown('ArrowRight')) dx += 1;
        if (isKeyDown('ArrowUp'))    dy -= 1;
        if (isKeyDown('ArrowDown'))  dy += 1;

        if (dx !== 0 && dy !== 0) {
            const diag = Math.SQRT1_2;
            dx *= diag;
            dy *= diag;
        }

        const moveX = dx * PLAYER_SPEED * dt + windForceX * dt;
        const moveY = dy * PLAYER_SPEED * dt + windForceY * dt;

        const nextX = Math.max(0, Math.min(this.areaWidth - this.width, this.x + moveX));
        const nextY = Math.max(0, this.y + moveY);

        if (!this.collides(nextX, this.y, obstacles)) {
            this.x = nextX;
        }
        if (!this.collides(this.x, nextY, obstacles)) {
            this.y = nextY;
        }
    }

    collides(x, y, obstacles) {
        for (const obs of obstacles) {
            if (
                x < obs.x + obs.width &&
                x + this.width > obs.x &&
                y < obs.y + obs.height &&
                y + this.height > obs.y
            ) {
                return true;
            }
        }
        return false;
    }

    hasReachedTop() {
        return this.y <= 0;
    }

    hasFallenOff() {
        return this.y >= this.areaHeight;
    }

    draw(ctx) {
        if (this.image.complete && this.image.naturalWidth > 0) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            ctx.fillStyle = '#4a9eff';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}

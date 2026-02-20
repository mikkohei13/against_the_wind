const SIZE_MIN = 15;
const SIZE_MAX = 30;

const SPAWN_RATES = { none: 0, few: 0.5, some: 1.5, lot: 3 };

export class MovingObstacles {
    constructor(areaWidth, areaHeight) {
        this.areaWidth = areaWidth;
        this.areaHeight = areaHeight;
        this.items = [];
        this.spawnRate = 0;
        this.spawnAccumulator = 0;
    }

    configure(density) {
        this.spawnRate = SPAWN_RATES[density] ?? 0;
        this.items = [];
        this.spawnAccumulator = 0;
    }

    increaseSpawnRate(factor) {
        this.spawnRate *= factor;
    }

    spawn() {
        const w = SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN);
        const h = SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN);
        const x = Math.random() * (this.areaWidth - w);
        this.items.push({ x, y: -h, width: w, height: h });
    }

    update(dt, windForceX, windForceY, finishLineY) {
        if (this.spawnRate > 0) {
            this.spawnAccumulator += dt;
            const interval = 1 / this.spawnRate;
            while (this.spawnAccumulator >= interval) {
                this.spawnAccumulator -= interval;
                this.spawn();
            }
        }

        const windSpeed = Math.sqrt(windForceX * windForceX + windForceY * windForceY);

        for (let i = this.items.length - 1; i >= 0; i--) {
            const ob = this.items[i];
            if (ob.y + ob.height < finishLineY) {
                ob.y += windSpeed * dt;
            } else {
                ob.x += windForceX * dt;
                ob.y += windForceY * dt;
            }

            if (ob.y > this.areaHeight + 10 || ob.x + ob.width < -10 || ob.x > this.areaWidth + 10) {
                this.items.splice(i, 1);
            }
        }
    }

    hitsPlayer(player) {
        for (const ob of this.items) {
            if (
                player.x < ob.x + ob.width &&
                player.x + player.width > ob.x &&
                player.y < ob.y + ob.height &&
                player.y + player.height > ob.y
            ) {
                return true;
            }
        }
        return false;
    }

    draw(ctx) {
        for (const ob of this.items) {
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(ob.x, ob.y, ob.width, ob.height);

            ctx.strokeStyle = '#d8b4fe';
            ctx.lineWidth = 1;
            ctx.strokeRect(ob.x + 0.5, ob.y + 0.5, ob.width - 1, ob.height - 1);
        }
    }
}

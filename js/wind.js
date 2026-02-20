const BASE_WIND_FORCE = 100;
const SNOWFLAKE_COUNT = 80;
const SNOWFLAKE_SPEED_MIN = 120;
const SNOWFLAKE_SPEED_MAX = 220;
const SNOWFLAKE_SIZE_MIN = 1.5;
const SNOWFLAKE_SIZE_MAX = 3.5;

const SPEED_VARIANCE = { zero: 0, little: 0.3, lot: 0.6 };
const DIR_VARIANCE_DEG = { zero: 0, little: 15, lot: 30 };

function smoothNoise(t, seed) {
    return (
        Math.sin(t * 0.7 + seed) * 0.5 +
        Math.sin(t * 1.3 + seed + 2.1) * 0.3 +
        Math.sin(t * 2.1 + seed + 4.3) * 0.2
    );
}

export class Wind {
    constructor(areaWidth, areaHeight) {
        this.areaWidth = areaWidth;
        this.areaHeight = areaHeight;
        this.snowflakes = [];
        this.time = 0;
        this.speedVarianceFactor = 0;
        this.dirVarianceDeg = 0;
        this.currentForce = BASE_WIND_FORCE;
        this.currentAngleRad = 0;

        for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
            this.snowflakes.push(this.createSnowflake(true));
        }
    }

    configure(speedVariance, directionVariance) {
        this.speedVarianceFactor = SPEED_VARIANCE[speedVariance] ?? 0;
        this.dirVarianceDeg = DIR_VARIANCE_DEG[directionVariance] ?? 0;
    }

    createSnowflake(randomY) {
        return {
            x: Math.random() * this.areaWidth,
            y: randomY ? Math.random() * this.areaHeight : -5,
            speed: SNOWFLAKE_SPEED_MIN + Math.random() * (SNOWFLAKE_SPEED_MAX - SNOWFLAKE_SPEED_MIN),
            size: SNOWFLAKE_SIZE_MIN + Math.random() * (SNOWFLAKE_SIZE_MAX - SNOWFLAKE_SIZE_MIN),
            opacity: 0.2 + Math.random() * 0.5,
            drift: (Math.random() - 0.5) * 20,
        };
    }

    getForceX() {
        return this.currentForce * Math.sin(this.currentAngleRad);
    }

    getForceY() {
        return this.currentForce * Math.cos(this.currentAngleRad);
    }

    update(dt) {
        this.time += dt;

        const speedNoise = smoothNoise(this.time, 0);
        this.currentForce = BASE_WIND_FORCE * (1 + this.speedVarianceFactor * speedNoise);

        const dirNoise = smoothNoise(this.time * 0.6, 10);
        this.currentAngleRad = (this.dirVarianceDeg * dirNoise) * (Math.PI / 180);

        const windDriftX = Math.sin(this.currentAngleRad) * 60;
        const windSpeedMul = this.currentForce / BASE_WIND_FORCE;

        for (let i = 0; i < this.snowflakes.length; i++) {
            const s = this.snowflakes[i];
            s.y += s.speed * windSpeedMul * dt;
            s.x += (s.drift + windDriftX) * dt;

            if (s.y > this.areaHeight + 5 || s.x < -5 || s.x > this.areaWidth + 5) {
                this.snowflakes[i] = this.createSnowflake(false);
            }
        }
    }

    draw(ctx) {
        for (const s of this.snowflakes) {
            ctx.globalAlpha = s.opacity;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}

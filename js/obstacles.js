const OBSTACLE_SIZE_MIN = 25;
const OBSTACLE_SIZE_MAX = 60;
const OBSTACLE_COUNT = 10;
const PLAYER_SPAWN_MARGIN = 60;
const FINISH_LINE_MARGIN = 30;

export function generateObstacles(areaWidth, areaHeight, finishLineY) {
    const obstacles = [];
    let attempts = 0;
    const topY = finishLineY + FINISH_LINE_MARGIN;

    while (obstacles.length < OBSTACLE_COUNT && attempts < 500) {
        attempts++;

        const w = OBSTACLE_SIZE_MIN + Math.random() * (OBSTACLE_SIZE_MAX - OBSTACLE_SIZE_MIN);
        const h = OBSTACLE_SIZE_MIN + Math.random() * (OBSTACLE_SIZE_MAX - OBSTACLE_SIZE_MIN);
        const x = Math.random() * (areaWidth - w);
        const y = topY + Math.random() * (areaHeight - h - topY - PLAYER_SPAWN_MARGIN);

        const overlaps = obstacles.some((obs) => {
            const pad = 5;
            return (
                x < obs.x + obs.width + pad &&
                x + w + pad > obs.x &&
                y < obs.y + obs.height + pad &&
                y + h + pad > obs.y
            );
        });

        if (!overlaps) {
            obstacles.push({ x, y, width: w, height: h });
        }
    }

    return obstacles;
}

export function drawObstacles(ctx, obstacles) {
    for (const obs of obstacles) {
        ctx.fillStyle = '#e94560';
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        ctx.strokeStyle = '#ff6b81';
        ctx.lineWidth = 1;
        ctx.strokeRect(obs.x + 0.5, obs.y + 0.5, obs.width - 1, obs.height - 1);
    }
}

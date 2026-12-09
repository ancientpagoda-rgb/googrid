// Procedural renderer for the inferred simulation. The original sprites are not
// decoded yet, so critters are drawn from their species name/size class.

function drawSeed(ctx, food, time) {
  const pulse = 0.75 + 0.25 * Math.sin(time * 0.05 + food.x * 0.1 + food.y * 0.1);
  ctx.fillStyle = '#78d6a3';
  ctx.beginPath();
  ctx.arc(food.x, food.y, 2.5 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(food.x - 0.7, food.y - 0.7, 1, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorm(ctx, size, color, time) {
  const segments = 6;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    const x = size - t * size * 3.2;
    const y = Math.sin(time * 0.04 + i) * 1.2;
    ctx.globalAlpha = i === segments - 1 ? 1 : 0.72;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size * (1.15 - t * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBlob(ctx, size, color, time) {
  const wobble = Math.sin(time * 0.06) * 1.4;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, wobble, size * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(-size * 0.45, wobble - size * 0.45, size * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

function drawFly(ctx, size, color, time) {
  const flap = Math.sin(time * 0.25) * 0.6;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 1.9, size * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.7, -size * (1.1 + flap), size * 0.8, size * 0.45, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-size * 0.7, size * (1.1 + flap), size * 0.8, size * 0.45, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0d11';
  ctx.beginPath();
  ctx.arc(size * 1.35, 0, size * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function drawEllipse(ctx, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 1.9, size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(size * 1.15, -size * 0.35, size * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0d11';
  ctx.beginPath();
  ctx.arc(size * 1.28, -size * 0.35, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWorld(ctx, world, time = 0) {
  const canvasWidth = ctx.canvas?.width ?? world.width;
  const canvasHeight = ctx.canvas?.height ?? world.height;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a0d11';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.strokeStyle = 'rgba(120,140,170,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= canvasWidth; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvasHeight);
  }
  for (let y = 0; y <= canvasHeight; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
  }
  ctx.stroke();

  ctx.scale(canvasWidth / world.width, canvasHeight / world.height);
  for (const item of world.food) drawSeed(ctx, item, time);
  for (const critter of world.critters) {
    ctx.save();
    ctx.translate(critter.x, critter.y);
    ctx.rotate(Math.atan2(critter.vy, critter.vx));
    const species = critter.species && typeof critter.species === 'object' ? critter.species : world.species;
    const size = 4 + critter.sizeClass * 2;
    if (species.shape === 'worm') drawWorm(ctx, size, species.color, time);
    else if (species.shape === 'blob') drawBlob(ctx, size, species.color, time);
    else if (species.shape === 'fly') drawFly(ctx, size, species.color, time);
    else drawEllipse(ctx, size, species.color);
    ctx.restore();
  }
  ctx.restore();
}
// Procedural renderer for the inferred simulation. The original sprites are not
// decoded yet, so critters are drawn from their species name/size class. The
// palette and gooey silhouettes are styled after the recovered Goopod icon and
// the GooGrid living-wallpaper look, but they are not bit-exact originals.

function drawSeed(ctx, food, time) {
  const pulse = 0.75 + 0.25 * Math.sin(time * 0.05 + food.x * 0.1 + food.y * 0.1);
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#00100a';
  ctx.beginPath();
  ctx.arc(food.x, food.y + 1.5, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#63d48d';
  ctx.beginPath();
  ctx.ellipse(food.x, food.y, 3.4 + pulse * 1.1, 2.5 + pulse * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,255,235,0.9)';
  ctx.beginPath();
  ctx.arc(food.x - 1.1, food.y - 1.1, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWorm(ctx, size, color, time) {
  const segments = 7;
  const length = size * 5.6;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, size * 1.15, size * 2.4, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = segments - 1; i >= 0; i--) {
    const t = i / (segments - 1);
    const x = size * 1.15 - t * length;
    const y = Math.sin(time * 0.05 + i * 0.75) * size * 0.38 * (1 - t * 0.45);
    ctx.globalAlpha = 0.9 - t * 0.18;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size * (1.28 - t * 0.58), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.beginPath();
  ctx.arc(size * 1.62, -size * 0.22, size * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#08110c';
  ctx.beginPath();
  ctx.arc(size * 1.82, -size * 0.16, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 1.82, size * 0.28, size * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBlob(ctx, size, color, time) {
  const wobble = Math.sin(time * 0.06) * 1.6;
  const radius = size * 1.5;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, size * 1.15, radius * 1.05, size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, wobble, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#00100a';
  ctx.beginPath();
  ctx.arc(0, wobble + radius * 0.18, radius * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(-radius * 0.36, wobble - radius * 0.42, radius * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.9;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(-radius * 0.48, wobble - radius * 0.55, radius * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFly(ctx, size, color, time) {
  const flap = Math.sin(time * 0.25) * 0.6;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, size * 1.25, size * 2.2, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(220,245,230,0.42)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.45, -size * (1.15 + flap), size * 1.15, size * 0.55, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-size * 0.45, size * (1.15 + flap), size * 1.15, size * 0.55, 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 2.05, size * 1.0, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.25, -size * 0.22, size * 1.25, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#08110c';
  ctx.beginPath();
  ctx.arc(size * 2.2, 0, size * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(size * 2.36, -size * 0.18, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 2.36, size * 0.2, size * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(8,17,12,0.8)';
  ctx.lineWidth = Math.max(1, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(size * 2.0, -size * 0.45);
  ctx.quadraticCurveTo(size * 2.8, -size * 1.0, size * 3.2, -size * 0.8);
  ctx.moveTo(size * 2.0, size * 0.45);
  ctx.quadraticCurveTo(size * 2.8, size * 1.0, size * 3.2, size * 0.8);
  ctx.stroke();
  ctx.restore();
}

function drawEllipse(ctx, size, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, size * 1.15, size * 2.1, size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 2.0, size, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.25, -size * 0.28, size * 1.3, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#08110c';
  ctx.beginPath();
  ctx.arc(size * 1.45, -size * 0.18, size * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGoopod(ctx, size, color, time) {
  const wobble = Math.sin(time * 0.07) * 1.8;
  const radius = size * 1.65;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, size * 1.25, radius * 1.1, size * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, wobble, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.38;
  ctx.fillStyle = '#001a0c';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.04, wobble + radius * 0.06, radius * 0.64, radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.65;
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(-radius * 0.42, wobble - radius * 0.46, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#06120a';
  ctx.beginPath();
  ctx.arc(-radius * 0.22, wobble - radius * 0.05, radius * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(radius * 0.22, wobble - radius * 0.05, radius * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(6,18,10,0.8)';
  ctx.lineWidth = Math.max(1, size * 0.12);
  ctx.beginPath();
  ctx.arc(0, wobble + radius * 0.18, radius * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawBackdrop(ctx, width, height, time) {
  ctx.fillStyle = '#07110d';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(42,150,96,0.075)';
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.46, Math.max(width, height) * 0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(130,220,170,0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  ctx.fillStyle = 'rgba(170,245,195,0.12)';
  for (let x = 20; x < width; x += 40) {
    for (let y = 20; y < height; y += 40) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(0, 0, width, 16);
  ctx.fillRect(0, height - 16, width, 16);
  ctx.fillRect(0, 0, 16, height);
  ctx.fillRect(width - 16, 0, 16, height);
}

export function drawWorld(ctx, world, time = 0) {
  const canvasWidth = ctx.canvas?.width ?? world.width;
  const canvasHeight = ctx.canvas?.height ?? world.height;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawBackdrop(ctx, canvasWidth, canvasHeight, time);
  ctx.scale(canvasWidth / world.width, canvasHeight / world.height);

  for (const item of world.food) drawSeed(ctx, item, time);

  for (const critter of world.critters) {
    ctx.save();
    ctx.translate(critter.x, critter.y);
    ctx.rotate(Math.atan2(critter.vy, critter.vx));
    const species = critter.species && typeof critter.species === 'object' ? critter.species : world.species;
    const size = 6 + critter.sizeClass * 3.5;
    if (species.shape === 'worm') drawWorm(ctx, size, species.color, time);
    else if (species.shape === 'blob') drawBlob(ctx, size, species.color, time);
    else if (species.shape === 'fly') drawFly(ctx, size, species.color, time);
    else if (species.shape === 'goopod') drawGoopod(ctx, size, species.color, time);
    else drawEllipse(ctx, size, species.color);
    ctx.restore();
  }
  ctx.restore();
}
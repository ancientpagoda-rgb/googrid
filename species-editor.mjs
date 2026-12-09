export function normalizeSpeciesOverrides(input) {
  const sizeClass = Number(input.sizeClass);
  const lifePoints = Number(input.lifePoints);
  const speed = Number(input.speed);
  if (!Number.isInteger(sizeClass) || sizeClass < 1 || sizeClass > 9) throw new Error('size class must be an integer from 1 to 9');
  if (!Number.isFinite(lifePoints) || lifePoints <= 0) throw new Error('life points must be positive');
  if (!Number.isFinite(speed) || speed < 0) throw new Error('speed must be non-negative');
  return { sizeClass, lifePoints, speed };
}

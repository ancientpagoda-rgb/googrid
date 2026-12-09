import { INFERRED_PARAMETERS } from './parameters.mjs';

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return hash;
}

function shapeFromName(name) {
  const value = name.toLowerCase();
  if (/goopod/.test(value)) return 'goopod';
  if (/worm|leech|inchworm/.test(value)) return 'worm';
  if (/blob|spazz|goo/.test(value)) return 'blob';
  if (/bee|fly|moth|bird/.test(value)) return 'fly';
  return 'ellipse';
}

export class GooSpecies {
  constructor({ id = '', name, author = '', description = '', sizeClass = 1, lifePoints = INFERRED_PARAMETERS.LIFE_POINTS_PER_SIZE_CLASS * sizeClass, speed = INFERRED_PARAMETERS.BASE_SPEED_UNITS, color, shape, reproduceAt, eatRadius, foodValue, capacity, reproduction = false } = {}) {
    if (!name) throw new Error('species name is required');
    this.name = name;
    this.id = id;
    this.author = author;
    this.description = description;
    this.sizeClass = sizeClass;
    this.lifePoints = lifePoints;
    this.speed = speed;
    this.color = color || `hsl(${hashString(name) % 360} 65% 58%)`;
    this.shape = shape || shapeFromName(name);
    this.reproduceAt = reproduceAt ?? Math.max(1, Math.floor(lifePoints * 0.75));
    this.eatRadius = eatRadius ?? 8 + sizeClass * 2;
    this.foodValue = foodValue ?? 2;
    this.capacity = capacity ?? 160;
    this.reproduction = reproduction;
  }

  static fromRecovered(metadata, overrides = {}) {
    return new GooSpecies({ ...metadata, ...overrides });
  }

  static fromJSON(data) {
    return new GooSpecies(data);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      author: this.author,
      description: this.description,
      sizeClass: this.sizeClass,
      lifePoints: this.lifePoints,
      speed: this.speed,
      color: this.color,
      shape: this.shape,
      reproduceAt: this.reproduceAt,
      eatRadius: this.eatRadius,
      foodValue: this.foodValue,
      capacity: this.capacity,
      reproduction: this.reproduction,
    };
  }
}

class SeededRandom {
  constructor(seed = 1) { this.state = (seed >>> 0) || 1; }
  next() {
    let x = this.state;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.state = x >>> 0;
    return this.state / 0x100000000;
  }
}

export class GooWorld {
  constructor({ seed = 1, width = 640, height = 480, species, speciesList, food = [], feeding = false, reproduction = false, foodCap = 0 }) {
    if (!species) throw new Error('species is required');
    this.width = width;
    this.height = height;
    this.species = species;
    this.speciesList = speciesList ?? [species];
    if (!this.speciesList.includes(species)) this.speciesList.unshift(species);
    this.seed = seed;
    this.random = new SeededRandom(seed);
    this.critters = [];
    this.food = food.map((item) => ({ x: item.x, y: item.y, value: item.value ?? 1, age: item.age ?? 0 }));
    this.feeding = feeding;
    this.reproduction = reproduction;
    this.foodCap = foodCap;
    this.tickCount = 0;
  }

  speciesFor(critter) {
    if (critter.species && typeof critter.species === 'object') return critter.species;
    const name = typeof critter.species === 'string' ? critter.species : '';
    return this.speciesList.find((item) => item.name === name) ?? this.species;
  }

  addCritter({ species = this.species, x = this.width / 2, y = this.height / 2 } = {}) {
    const target = typeof species === 'string'
      ? (this.speciesList.find((item) => item.name === species) ?? this.species)
      : species;
    const angle = this.random.next() * Math.PI * 2;
    const critter = {
      id: this.critters.length,
      x: Math.max(0, Math.min(this.width, x)),
      y: Math.max(0, Math.min(this.height, y)),
      vx: Math.cos(angle),
      vy: Math.sin(angle),
      lifePoints: target.lifePoints,
      species: target,
      sizeClass: target.sizeClass,
    };
    this.critters.push(critter);
    return critter;
  }

  addFood(x = this.random.next() * this.width, y = this.random.next() * this.height, value = this.species.foodValue) {
    const food = {
      x: Math.max(0, Math.min(this.width, x)),
      y: Math.max(0, Math.min(this.height, y)),
      value,
      age: 0,
    };
    this.food.push(food);
    return food;
  }

  eat(critter, species = this.speciesFor(critter)) {
    const index = this.food.findIndex((item) => Math.hypot(item.x - critter.x, item.y - critter.y) <= species.eatRadius);
    if (index < 0) return;
    const item = this.food[index];
    critter.lifePoints = Math.min(critter.lifePoints + item.value, species.lifePoints);
    this.food.splice(index, 1);
  }

  reproduce() {
    if (this.food.length === 0) return;
    const parent = this.critters.find((critter) => critter.lifePoints >= this.speciesFor(critter).reproduceAt);
    if (!parent) return;
    const species = this.speciesFor(parent);
    const count = this.critters.filter((critter) => this.speciesFor(critter) === species).length;
    if (count >= species.capacity) return;
    const angle = this.random.next() * Math.PI * 2;
    const distance = 6 + species.sizeClass * 2;
    this.critters.push({
      id: this.critters.length,
      x: Math.max(0, Math.min(this.width, parent.x + Math.cos(angle) * distance)),
      y: Math.max(0, Math.min(this.height, parent.y + Math.sin(angle) * distance)),
      vx: Math.cos(angle) * 0.5,
      vy: Math.sin(angle) * 0.5,
      lifePoints: Math.max(1, Math.floor(parent.lifePoints / 2)),
      species: species,
      sizeClass: species.sizeClass,
    });
    this.food.pop();
  }

  tick() {
    this.tickCount += 1;
    for (const c of this.critters) {
      const species = this.speciesFor(c);
      c.x += c.vx * species.speed;
      c.y += c.vy * species.speed;
      if (c.x < 0 || c.x > this.width) { c.vx *= -1; c.x = Math.max(0, Math.min(this.width, c.x)); }
      if (c.y < 0 || c.y > this.height) { c.vy *= -1; c.y = Math.max(0, Math.min(this.height, c.y)); }
      if (this.feeding) this.eat(c, species);
      c.lifePoints -= 1;
    }
    this.critters = this.critters.filter(c => c.lifePoints > 0);
    if (this.reproduction) this.reproduce();
    if (this.foodCap > 0 && this.food.length < this.foodCap) {
      this.addFood(undefined, undefined, this.species.foodValue);
    }
  }

  snapshot() {
    return JSON.parse(JSON.stringify({
      tickCount: this.tickCount,
      width: this.width,
      height: this.height,
      seed: this.seed,
      randomState: this.random.state,
      food: this.food,
      feeding: this.feeding,
      reproduction: this.reproduction,
      foodCap: this.foodCap,
      speciesList: this.speciesList.map((item) => item.toJSON()),
      critters: this.critters.map((critter) => ({ ...critter, species: this.speciesFor(critter).toJSON() })),
    }));
  }

  toJSON() {
    return {
      species: this.species.toJSON(),
      ...this.snapshot(),
    };
  }

  static fromJSON(data, species = GooSpecies.fromJSON(data.species)) {
    const listData = data.speciesList ?? (data.species ? [data.species] : [species]);
    const list = listData.map((item) => GooSpecies.fromJSON(item));
    const primary = list[0] ?? species;
    const world = new GooWorld({
      seed: data.seed ?? 1,
      width: data.width,
      height: data.height,
      species: primary,
      speciesList: list,
      food: data.food ?? [],
      feeding: data.feeding ?? false,
      reproduction: data.reproduction ?? false,
      foodCap: data.foodCap ?? 0,
    });
    world.tickCount = data.tickCount;
    world.critters = (data.critters ?? []).map((critter) => {
      const name = typeof critter.species === 'string' ? critter.species : critter.species?.name;
      const target = list.find((item) => item.name === name) ?? primary;
      return { ...critter, species: target };
    });
    world.random.state = data.randomState ?? 1;
    return world;
  }
}

import * as THREE from "three";
import { Sfx } from "./sfx";

/** A small first-person wave shooter. Everything is drawn from code: no models or textures to download. */

const HALF = 30; // the arena runs from -HALF to HALF on x and z
const EYE = 1.65;
const RADIUS = 0.4;
const MAG = 30;
const RESERVE = 150;
const FIRE_GAP = 0.092;
const RELOAD_TIME = 1.7;
const UAV_STREAK = 5;
const UAV_TIME = 15;

type Box = { min: THREE.Vector3; max: THREE.Vector3 };
type Part = THREE.Group | THREE.Mesh;
type Enemy = {
  group: THREE.Group;
  legs: Part[];
  arms: THREE.Group;
  flash: THREE.Mesh;
  hp: number;
  speed: number;
  walk: number;
  strafe: number;
  nextShot: number;
  burst: number;
  seenAt: number;
  firedAt: number;
  deadAt: number;
};
type Grenade = { mesh: THREE.Mesh; vel: THREE.Vector3; boomAt: number };
type Puff = { mesh: THREE.Mesh; vel: THREE.Vector3; born: number; life: number; grow: number };

export type Hud = {
  hp: number;
  ammo: number;
  reserve: number;
  grenades: number;
  score: number;
  wave: number;
  left: number;
  streak: number;
  uav: boolean;
  reloading: boolean;
  aiming: boolean;
};
export type GameEvent =
  | { type: "hit"; kill: boolean }
  | { type: "points"; text: string; points: number }
  | { type: "feed"; text: string; headshot: boolean }
  | { type: "banner"; title: string; sub: string }
  | { type: "hurt"; angle: number }
  | { type: "over"; score: number; wave: number; kills: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Distance along a ray to a box, or Infinity. */
function rayBox(o: THREE.Vector3, d: THREE.Vector3, min: THREE.Vector3, max: THREE.Vector3) {
  let near = 0;
  let far = Infinity;
  for (const k of ["x", "y", "z"] as const) {
    if (Math.abs(d[k]) < 1e-8) {
      if (o[k] < min[k] || o[k] > max[k]) return Infinity;
      continue;
    }
    const a = (min[k] - o[k]) / d[k];
    const b = (max[k] - o[k]) / d[k];
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return Infinity;
  }
  return near;
}

function noiseTexture(base: string, spots: string[], repeat: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = spots[i % spots.length];
    g.globalAlpha = rand(0.05, 0.3);
    const s = rand(1, 4);
    g.fillRect(rand(0, 256), rand(0, 256), s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Engine {
  readonly sfx = new Sfx();
  readonly player = { pos: V(0, 0, 24), yaw: 0, pitch: 0, vy: 0 };
  enemies: Enemy[] = [];
  running = false;

  /** Filled in by the keyboard, mouse and touch handlers. */
  readonly input = { x: 0, y: 0, fire: false, aim: false, sprint: false, jump: false };
  /** Wider hit boxes for thumbs. */
  assist = false;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(72, 1, 0.1, 220);
  private gunScene = new THREE.Scene();
  private gunCamera = new THREE.PerspectiveCamera(55, 1, 0.01, 10);
  private gun = new THREE.Group();
  private muzzle!: THREE.Mesh;
  private muzzleLight = new THREE.PointLight(0xffc070, 0, 14);
  private boxes: Box[] = [];
  private blocked = new Uint8Array(HALF * 2 * HALF * 2);
  private flow = new Int16Array(HALF * 2 * HALF * 2);
  private flowAt = 0;
  private grenadesOut: Grenade[] = [];
  private puffs: Puff[] = [];
  private tracers: { line: THREE.Line; until: number }[] = [];
  private cube = new THREE.BoxGeometry(1, 1, 1);
  private mats = new Map<string, THREE.Material>();

  private now = 0;
  private last = 0;
  private raf = 0;
  private ads = 0;
  private kick = 0;
  private bob = 0;
  private spread = 0;
  private shotAt = 0;
  private reloadAt = -1;
  private hurtAt = -99;
  private uavUntil = -1;
  private nextWaveAt = -1;
  private toSpawn = 0;
  private spawnAt = 0;
  private kills = 0;
  private dead = false;
  private hud: Hud = this.freshHud();

  constructor(
    private canvas: HTMLCanvasElement,
    private onHud: (h: Hud) => void,
    private emit: (e: GameEvent) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.renderer.autoClear = false;
    this.buildWorld();
    this.buildGun();
    this.resize();
    this.renderer.compile(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.frame);
  }

  private freshHud(): Hud {
    return { hp: 100, ammo: MAG, reserve: RESERVE, grenades: 2, score: 0, wave: 0, left: 0, streak: 0, uav: false, reloading: false, aiming: false };
  }

  // --- Building the scene ---

  private mat(color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
    const key = color + JSON.stringify(opts);
    if (!this.mats.has(key)) this.mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts }));
    return this.mats.get(key)!;
  }

  private part(parent: THREE.Object3D, size: [number, number, number], at: [number, number, number], color: number, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
    const m = new THREE.Mesh(this.cube, this.mat(color, opts));
    m.scale.set(...size);
    m.position.set(...at);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /** A solid block standing on the ground (or at `y`). */
  private solid(x: number, z: number, w: number, h: number, d: number, color: number, y = 0) {
    this.part(this.scene, [w, h, d], [x, y + h / 2, z], color);
    this.boxes.push({ min: V(x - w / 2, y, z - d / 2), max: V(x + w / 2, y + h, z + d / 2) });
  }

  private container(x: number, z: number, color: number, along: "x" | "z", y = 0) {
    const [w, d] = along === "x" ? [6, 2.4] : [2.4, 6];
    this.solid(x, z, w, 2.6, d, color, y);
    const dark = new THREE.Color(color).multiplyScalar(0.7).getHex();
    for (let i = -5; i <= 5; i++) {
      const o = i * 0.54;
      if (along === "x") this.part(this.scene, [0.16, 2.4, 2.5], [x + o, y + 1.3, z], dark);
      else this.part(this.scene, [2.5, 2.4, 0.16], [x, y + 1.3, z + o], dark);
    }
  }

  private buildWorld() {
    const s = this.scene;
    s.fog = new THREE.Fog(0xb07a55, 22, 95);

    // Dusk sky
    const sky = document.createElement("canvas");
    sky.width = 8;
    sky.height = 256;
    const g = sky.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    [[0, "#141c2e"], [0.28, "#3a4258"], [0.42, "#a8643f"], [0.5, "#f0a35e"], [1, "#6b4a38"]].forEach(([p, c]) => grad.addColorStop(p as number, c as string));
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
    const skyTex = new THREE.CanvasTexture(sky);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    s.add(new THREE.Mesh(new THREE.SphereGeometry(140, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })));

    s.add(new THREE.HemisphereLight(0xa9b8d6, 0x8a6a50, 2.6));
    const sun = new THREE.DirectionalLight(0xffb070, 3);
    sun.position.set(-28, 30, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, far: 110 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    s.add(sun, this.muzzleLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      new THREE.MeshStandardMaterial({ map: noiseTexture("#6f6050", ["#8f7c64", "#4c4137", "#a08a6c"], 40), roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    s.add(ground);

    // Perimeter wall
    const concrete = 0x7c766c;
    for (const side of [-1, 1]) {
      this.solid(0, side * (HALF + 0.5), HALF * 2 + 2, 4, 1, concrete);
      this.solid(side * (HALF + 0.5), 0, 1, 4, HALF * 2 + 2, concrete);
    }
    // Skyline outside the wall
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      const r = rand(46, 72);
      const h = rand(6, 22);
      this.part(s, [rand(5, 11), h, rand(5, 11)], [Math.cos(a) * r, h / 2, Math.sin(a) * r], 0x3a342f);
    }

    // Shipping yard, kept clear around the spawn point at (0, 24)
    this.container(-9, 12, 0x8c3f2e, "x");
    this.container(-9, 12, 0x35566b, "x", 2.6);
    this.container(10, 13, 0x3f5d42, "z");
    this.container(0, 3, 0x35566b, "x");
    this.container(-19, 2, 0x3f5d42, "z");
    this.container(18, -2, 0x8c3f2e, "z");
    this.container(18, -2, 0x9a7b35, "z", 2.6);
    this.container(-8, -10, 0x9a7b35, "z");
    this.container(8, -13, 0x35566b, "x");
    this.container(-20, -18, 0x8c3f2e, "x");
    this.container(22, -20, 0x3f5d42, "x");

    // A ruined building with two ways in
    this.solid(-5, -22, 8, 3.4, 0.5, concrete);
    this.solid(5, -22, 5, 3.4, 0.5, concrete);
    this.solid(-9, -25, 0.5, 3.4, 6, concrete);
    this.solid(7.5, -24.2, 0.5, 3.4, 4, concrete);

    // Crates, sandbags and barrels
    for (const [x, z, h] of [[4, 18, 1.2], [5.3, 18.2, 1.2], [-14, 18, 1.3], [-3, 8.5, 1.2], [13, 4, 1.3], [-12, -3, 1.2], [4, -5, 1.3], [-2, -15, 1.2], [14, -9, 1.2], [24, 10, 1.3], [-25, 10, 1.3], [26, -10, 1.2], [-26, -8, 1.2]]) {
      this.solid(x, z, 1.25, h, 1.25, 0x7a5c38);
      this.part(s, [1.3, 0.1, 1.3], [x, h - 0.05, z], 0x57401f);
      this.part(s, [1.3, 0.1, 1.3], [x, 0.08, z], 0x57401f);
    }
    for (const [x, z, w, d] of [[-4, 20, 3.2, 0.8], [19, 19, 0.8, 3.4], [-20, 22, 3.4, 0.8], [-14, -14, 3.4, 0.8], [12, -19, 0.8, 3]]) this.solid(x, z, w, 1.05, d, 0x8d7a58);
    const drum = new THREE.CylinderGeometry(0.4, 0.4, 1.15, 14);
    for (const [x, z, c] of [[8.2, 8.8, 0x8c2f22], [7.3, 8.9, 0x2f4a5c], [-16.8, 5.8, 0x8c2f22], [15.8, -6, 0x2f4a5c], [-5.6, -13.6, 0x8c2f22]]) {
      const m = new THREE.Mesh(drum, this.mat(c, { metalness: 0.4, roughness: 0.5 }));
      m.position.set(x, 0.575, z);
      m.castShadow = true;
      s.add(m);
      this.boxes.push({ min: V(x - 0.4, 0, z - 0.4), max: V(x + 0.4, 1.15, z + 0.4) });
    }
    for (const [x, z] of [[-27, 27], [27, 27], [-27, -27], [27, -27]]) {
      this.solid(x, z, 0.3, 7, 0.3, 0x2c2c2c);
      this.part(s, [1.4, 0.3, 1.4], [x, 7, z], 0xfff0c8, { emissive: 0xffd890, emissiveIntensity: 2 });
    }

    // Cells the enemies cannot walk through
    for (let i = 0; i < this.blocked.length; i++) {
      const x = (i % (HALF * 2)) - HALF + 0.5;
      const z = Math.floor(i / (HALF * 2)) - HALF + 0.5;
      if (this.boxes.some((b) => b.min.y < 1 && x > b.min.x - 0.45 && x < b.max.x + 0.45 && z > b.min.z - 0.45 && z < b.max.z + 0.45)) this.blocked[i] = 1;
    }
  }

  private buildGun() {
    const black = 0x3a3f47;
    const tan = 0x6e5f48;
    const metal = { metalness: 0.2, roughness: 0.5 };
    const g = this.gun;
    this.part(g, [0.055, 0.075, 0.34], [0, 0, 0], black, metal); // receiver
    this.part(g, [0.05, 0.055, 0.26], [0, 0.004, -0.29], tan); // handguard
    this.part(g, [0.018, 0.018, 0.2], [0, 0.01, -0.5], black, metal); // barrel
    this.part(g, [0.03, 0.03, 0.06], [0, 0.01, -0.6], black, metal);
    this.part(g, [0.034, 0.16, 0.06], [0, -0.1, -0.07], black).rotation.x = 0.22; // magazine
    this.part(g, [0.034, 0.11, 0.045], [0, -0.085, 0.11], black).rotation.x = -0.35; // grip
    this.part(g, [0.045, 0.08, 0.2], [0, -0.035, 0.27], black); // stock
    this.part(g, [0.03, 0.012, 0.5], [0, 0.043, -0.12], black, metal); // rail
    // Red dot sight: an open frame with a glowing dot
    for (const x of [-0.026, 0.026]) this.part(g, [0.006, 0.055, 0.03], [x, 0.078, -0.06], black, metal);
    this.part(g, [0.058, 0.006, 0.03], [0, 0.107, -0.06], black, metal);
    this.part(g, [0.058, 0.008, 0.06], [0, 0.052, -0.06], black, metal);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.002, 12), new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false }));
    dot.position.set(0, 0.079, -0.07);
    g.add(dot);
    // Gloved hands
    this.part(g, [0.06, 0.06, 0.1], [0, -0.04, -0.28], 0x2f3328);
    this.part(g, [0.08, 0.08, 0.34], [-0.1, -0.12, -0.13], 0x4a5138).rotation.set(0.35, -0.6, 0);
    this.part(g, [0.06, 0.07, 0.07], [0, -0.09, 0.12], 0x2f3328);
    this.part(g, [0.08, 0.08, 0.3], [0.05, -0.15, 0.28], 0x4a5138).rotation.set(0.35, 0.25, 0);

    this.muzzle = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.24),
      new THREE.MeshBasicMaterial({ map: this.flashTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    );
    this.muzzle.position.set(0, 0.01, -0.66);
    this.muzzle.visible = false;
    g.add(this.muzzle);

    const key = new THREE.DirectionalLight(0xffc890, 2.6);
    key.position.set(-1, 2, 1);
    this.gunScene.add(g, new THREE.HemisphereLight(0xb8c6e0, 0x8a7058, 3.4), key);
  }

  private flashTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    r.addColorStop(0, "#fffbe0");
    r.addColorStop(0.3, "#ffc04a");
    r.addColorStop(1, "rgba(255,90,0,0)");
    g.fillStyle = r;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const d = i % 2 ? 13 : 32;
      g.lineTo(32 + Math.cos(a) * d, 32 + Math.sin(a) * d);
    }
    g.fill();
    return new THREE.CanvasTexture(c);
  }

  private spawnEnemy() {
    const group = new THREE.Group();
    group.rotation.order = "YXZ";
    const torso = new THREE.Group();
    const [cloth, vest] = [[0x5b5a41, 0x33352a], [0x4b4f55, 0x24272b], [0x6d5a42, 0x3a3226]][Math.floor(Math.random() * 3)];
    const legs = [-0.13, 0.13].map((x) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.85, 0);
      this.part(leg, [0.2, 0.7, 0.22], [0, -0.35, 0], cloth);
      this.part(leg, [0.21, 0.17, 0.32], [0, -0.77, -0.04], 0x1c1a18);
      group.add(leg);
      return leg;
    });
    this.part(torso, [0.52, 0.62, 0.3], [0, 1.16, 0], cloth);
    this.part(torso, [0.56, 0.46, 0.38], [0, 1.2, 0], vest);
    for (const x of [-0.16, 0, 0.16]) this.part(torso, [0.12, 0.16, 0.08], [x, 1.07, -0.22], cloth);
    this.part(torso, [0.27, 0.27, 0.27], [0, 1.62, 0], 0x2a2623); // balaclava
    this.part(torso, [0.23, 0.07, 0.02], [0, 1.65, -0.135], 0xc99a75); // eyes
    this.part(torso, [0.34, 0.17, 0.36], [0, 1.76, 0], vest); // helmet
    const arms = new THREE.Group(); // with the rifle
    arms.position.set(0, 1.3, -0.2);
    this.part(arms, [0.15, 0.15, 0.5], [-0.25, -0.03, -0.02], cloth).rotation.set(0.15, -0.45, 0);
    this.part(arms, [0.15, 0.15, 0.42], [0.28, -0.06, 0.04], cloth).rotation.set(0.1, 0.25, 0);
    this.part(arms, [0.06, 0.1, 0.75], [0.07, 0.03, -0.28], 0x191b1e);
    this.part(arms, [0.04, 0.2, 0.07], [0.07, -0.1, -0.25], 0x191b1e);
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), this.muzzle.material as THREE.Material);
    flash.position.set(0.07, 0.03, -0.72);
    flash.rotation.y = Math.PI; // faces the player
    flash.visible = false;
    arms.add(flash);
    torso.add(arms);
    group.add(torso);

    // Far from the player and on open ground
    for (let tries = 0; tries < 80; tries++) {
      group.position.set(rand(-HALF + 2, HALF - 2), 0, rand(-HALF + 2, HALF - 2));
      const p = group.position;
      const c = this.cell(p.x, p.z);
      if (!this.blocked[c] && this.flow[c] >= 0 && p.distanceTo(this.player.pos) > 20 && (tries > 50 || !this.sees(p))) break;
    }
    this.scene.add(group);
    this.enemies.push({
      group, arms, legs, flash,
      hp: 100,
      speed: rand(2.3, 3.1) + Math.min(this.hud.wave * 0.12, 1.2),
      walk: rand(0, 6), strafe: Math.random() < 0.5 ? 1 : -1,
      nextShot: 0, burst: 0, seenAt: -1, firedAt: -99, deadAt: -1,
    });
  }

  // --- Helpers ---

  private cell(x: number, z: number) {
    const c = (v: number) => THREE.MathUtils.clamp(Math.floor(v + HALF), 0, HALF * 2 - 1);
    return c(z) * HALF * 2 + c(x);
  }

  private wallDistance(o: THREE.Vector3, d: THREE.Vector3) {
    let best = d.y < 0 ? -o.y / d.y : Infinity; // ground
    for (const b of this.boxes) best = Math.min(best, rayBox(o, d, b.min, b.max));
    return best;
  }

  private eye() {
    return V(this.player.pos.x, this.player.pos.y + EYE, this.player.pos.z);
  }

  private sees(from: THREE.Vector3, to = this.eye()) {
    const o = V(from.x, 1.4, from.z);
    const d = to.clone().sub(o);
    const dist = d.length();
    return this.wallDistance(o, d.normalize()) > dist - 0.1;
  }

  private collide(p: THREE.Vector3, r: number) {
    for (const b of this.boxes) {
      if (p.y + 1.6 < b.min.y || p.y > b.max.y - 0.05) continue;
      const nx = THREE.MathUtils.clamp(p.x, b.min.x, b.max.x);
      const nz = THREE.MathUtils.clamp(p.z, b.min.z, b.max.z);
      const dx = p.x - nx;
      const dz = p.z - nz;
      const d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-4) {
        p.x = nx + (dx / d) * r;
        p.z = nz + (dz / d) * r;
      } else {
        // Inside the box: leave through the closest side
        const out = [p.x - b.min.x, b.max.x - p.x, p.z - b.min.z, b.max.z - p.z];
        const i = out.indexOf(Math.min(...out));
        if (i === 0) p.x = b.min.x - r;
        else if (i === 1) p.x = b.max.x + r;
        else if (i === 2) p.z = b.min.z - r;
        else p.z = b.max.z + r;
      }
    }
    p.x = THREE.MathUtils.clamp(p.x, -HALF + r, HALF - r);
    p.z = THREE.MathUtils.clamp(p.z, -HALF + r, HALF - r);
  }

  /** Walking distance to the player for every cell, so enemies can go around cover. */
  private updateFlow() {
    const W = HALF * 2;
    this.flow.fill(-1);
    const start = this.cell(this.player.pos.x, this.player.pos.z);
    const queue = [start];
    this.flow[start] = 0;
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i];
      const x = c % W;
      for (const n of [x > 0 ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W]) {
        if (n < 0 || n >= W * W || this.flow[n] >= 0) continue;
        // Blocked cells only count when the player is standing on that crate
        if (this.blocked[n] && !this.blocked[c]) continue;
        this.flow[n] = this.flow[c] + 1;
        queue.push(n);
      }
    }
  }

  private puff(at: THREE.Vector3, color: number, size: number, vel: THREE.Vector3, life: number, grow = 0, glow = false) {
    const mat = glow ? new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, transparent: true });
    const mesh = new THREE.Mesh(this.cube, mat);
    mesh.scale.setScalar(size);
    mesh.position.copy(at);
    mesh.rotation.set(rand(0, 3), rand(0, 3), 0);
    this.scene.add(mesh);
    this.puffs.push({ mesh, vel, born: this.now, life, grow });
  }

  private tracer(from: THREE.Vector3, to: THREE.Vector3) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([from, to]),
      new THREE.LineBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.55, toneMapped: false }),
    );
    this.scene.add(line);
    this.tracers.push({ line, until: this.now + 0.05 });
  }

  // --- Player actions ---

  look(dx: number, dy: number) {
    if (!this.running || this.dead) return;
    const s = 0.0021 * (1 - this.ads * 0.45);
    this.player.yaw -= dx * s;
    this.player.pitch = THREE.MathUtils.clamp(this.player.pitch - dy * s, -1.45, 1.45);
  }

  reload() {
    if (!this.running || this.dead || this.reloadAt >= 0 || this.hud.ammo === MAG || !this.hud.reserve) return;
    this.reloadAt = this.now;
    this.sfx.reload();
  }

  throwGrenade() {
    if (!this.running || this.dead || !this.hud.grenades) return;
    this.hud.grenades--;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), this.mat(0x39422c));
    const dir = this.aimDir(0);
    mesh.position.copy(this.eye()).addScaledVector(dir, 0.5);
    this.scene.add(mesh);
    this.grenadesOut.push({ mesh, vel: dir.multiplyScalar(17).add(V(0, 3.5, 0)), boomAt: this.now + 1.8 });
    this.sfx.pin();
  }

  private aimDir(spread: number) {
    const { yaw, pitch } = this.player;
    return V(0, 0, -1).applyEuler(new THREE.Euler(pitch + rand(-spread, spread), yaw + rand(-spread, spread), 0, "YXZ"));
  }

  private shoot() {
    if (!this.hud.ammo) {
      if (this.hud.reserve) this.reload();
      else if (this.now - this.shotAt > 0.3) {
        this.shotAt = this.now;
        this.sfx.empty();
      }
      return;
    }
    this.shotAt = this.now;
    this.hud.ammo--;
    this.sfx.shot(1);
    const o = this.eye();
    const d = this.aimDir(this.spread);
    const wall = this.wallDistance(o, d);
    const pad = this.assist ? 0.18 : 0.02;
    let best = wall;
    let target: Enemy | undefined;
    let head = false;
    for (const e of this.enemies) {
      if (e.deadAt >= 0) continue;
      const p = e.group.position;
      const body = rayBox(o, d, V(p.x - 0.3 - pad, 0, p.z - 0.3 - pad), V(p.x + 0.3 + pad, 1.48, p.z + 0.3 + pad));
      const skull = rayBox(o, d, V(p.x - 0.19, 1.48, p.z - 0.19), V(p.x + 0.19, 1.88, p.z + 0.19));
      const t = Math.min(body, skull);
      if (t < best) {
        best = t;
        target = e;
        head = skull < body;
      }
    }
    const end = o.clone().addScaledVector(d, Math.min(best, 90));
    this.tracer(o.clone().add(V(0.12, -0.12, 0).applyAxisAngle(V(0, 1, 0), this.player.yaw)).addScaledVector(d, 1), end);
    if (target) {
      for (let i = 0; i < 4; i++) this.puff(end, 0x7a1712, 0.05, V(rand(-1.5, 1.5), rand(0, 2), rand(-1.5, 1.5)), 0.35);
      this.damageEnemy(target, head ? 100 : best > 25 ? 28 : 36, head ? "headshot" : "rifle");
    } else if (best < 90) {
      for (let i = 0; i < 3; i++) this.puff(end, 0xb8a78c, 0.05, V(rand(-1, 1), rand(0.4, 2), rand(-1, 1)), 0.35, 0.3);
    }
    // Recoil
    this.kick = 1;
    this.spread = Math.min(this.spread + 0.006, 0.045);
    this.player.pitch = Math.min(this.player.pitch + (this.ads > 0.5 ? 0.0045 : 0.008), 1.45);
    this.player.yaw += rand(-0.004, 0.004);
  }

  private damageEnemy(e: Enemy, dmg: number, how: "rifle" | "headshot" | "grenade") {
    if (e.deadAt >= 0) return;
    e.hp -= dmg;
    const kill = e.hp <= 0;
    this.emit({ type: "hit", kill });
    this.sfx.hit(kill);
    if (!kill) return;
    e.deadAt = this.now;
    e.flash.visible = false;
    this.kills++;
    this.hud.streak++;
    const points = how === "rifle" ? 100 : 150;
    this.hud.score += points;
    this.emit({ type: "points", text: how === "headshot" ? "Headshot" : how === "grenade" ? "Grenade kill" : "Enemy down", points });
    this.emit({ type: "feed", text: how === "grenade" ? "Frag" : "KB-24", headshot: how === "headshot" });
    if (this.hud.streak % UAV_STREAK === 0) {
      this.uavUntil = this.now + UAV_TIME;
      this.sfx.uav();
      this.emit({ type: "banner", title: "UAV online", sub: `${this.hud.streak} kill streak` });
    }
  }

  private hurt(dmg: number, from: THREE.Vector3) {
    if (this.dead) return;
    this.hud.hp = Math.max(0, this.hud.hp - dmg);
    this.hurtAt = this.now;
    this.sfx.hurt();
    const d = from.clone().sub(this.player.pos);
    this.emit({ type: "hurt", angle: Math.atan2(d.x, -d.z) + this.player.yaw });
    if (this.hud.hp > 0) return;
    this.dead = true;
    this.input.fire = this.input.aim = false;
    this.sfx.over();
    this.emit({ type: "over", score: this.hud.score, wave: this.hud.wave, kills: this.kills });
  }

  private explode(at: THREE.Vector3) {
    this.sfx.boom();
    for (let i = 0; i < 16; i++) this.puff(at, i % 2 ? 0xffa030 : 0xffe08a, rand(0.2, 0.5), V(rand(-7, 7), rand(1, 8), rand(-7, 7)), rand(0.25, 0.5), 1.5, true);
    for (let i = 0; i < 14; i++) this.puff(at, 0x4a433c, rand(0.3, 0.7), V(rand(-3, 3), rand(1, 4), rand(-3, 3)), rand(0.8, 1.6), 1.2);
    const reach = (p: THREE.Vector3) => {
      const d = p.distanceTo(at);
      return d < 6.5 && this.sees(at, V(p.x, 1.3, p.z)) ? 1 - d / 8 : 0;
    };
    for (const e of this.enemies) {
      const k = reach(e.group.position);
      if (k) this.damageEnemy(e, 190 * k, "grenade");
    }
    const self = reach(this.player.pos);
    if (self) this.hurt(70 * self, at);
    this.kick = 2;
  }

  // --- Game flow ---

  start() {
    this.enemies.forEach((e) => this.scene.remove(e.group));
    this.grenadesOut.forEach((g) => this.scene.remove(g.mesh));
    this.enemies = [];
    this.grenadesOut = [];
    this.hud = this.freshHud();
    this.player.pos.set(0, 0, 24);
    Object.assign(this.player, { yaw: 0, pitch: 0, vy: 0 });
    Object.assign(this.input, { x: 0, y: 0, fire: false, aim: false, sprint: false, jump: false });
    this.kills = this.toSpawn = 0;
    this.reloadAt = this.uavUntil = -1;
    this.hurtAt = -99;
    this.dead = false;
    this.nextWaveAt = this.now + 1.2;
    this.resume();
  }

  resume() {
    this.sfx.unlock();
    this.running = true;
  }

  pause() {
    this.running = false;
    Object.assign(this.input, { x: 0, y: 0, fire: false, aim: false, sprint: false, jump: false });
  }

  private updateWave() {
    const alive = this.enemies.filter((e) => e.deadAt < 0).length;
    this.hud.left = alive + this.toSpawn;
    if (this.nextWaveAt >= 0) {
      if (this.now < this.nextWaveAt) return;
      this.nextWaveAt = -1;
      this.hud.wave++;
      this.toSpawn = 3 + this.hud.wave * 2;
      this.hud.reserve = RESERVE;
      this.hud.grenades = 2;
      this.sfx.wave();
      this.emit({ type: "banner", title: `Wave ${this.hud.wave}`, sub: this.hud.wave === 1 ? "Hold the yard" : "Ammo resupplied" });
    } else if (!alive && !this.toSpawn) {
      this.hud.score += 250;
      this.emit({ type: "points", text: "Wave cleared", points: 250 });
      this.nextWaveAt = this.now + 4;
    }
    if (this.toSpawn && this.now > this.spawnAt && alive < Math.min(3 + this.hud.wave, 9)) {
      this.toSpawn--;
      this.spawnAt = this.now + rand(0.6, 1.6);
      this.spawnEnemy();
    }
  }

  private updatePlayer(dt: number) {
    const { pos, yaw } = this.player;
    const i = this.input;
    const aiming = i.aim && this.reloadAt < 0;
    const len = Math.hypot(i.x, i.y);
    const sprint = i.sprint && i.y > 0.3 && !aiming && !i.fire;
    const speed = sprint ? 7.4 : aiming ? 2.6 : 4.7;
    if (len > 0.05) {
      const k = (speed * dt) / Math.max(len, 1);
      pos.x += (i.x * Math.cos(yaw) - i.y * Math.sin(yaw)) * k;
      pos.z += (-i.x * Math.sin(yaw) - i.y * Math.cos(yaw)) * k;
      this.bob += dt * speed * 1.9;
    }
    // Stand on whatever is below: the ground, or a crate you jumped onto
    let floor = 0;
    for (const b of this.boxes) {
      if (b.max.y <= pos.y + 0.06 && pos.x > b.min.x - 0.25 && pos.x < b.max.x + 0.25 && pos.z > b.min.z - 0.25 && pos.z < b.max.z + 0.25) floor = Math.max(floor, b.max.y);
    }
    if (i.jump && pos.y <= floor + 0.01) this.player.vy = 6.6;
    i.jump = false;
    this.player.vy -= 17 * dt;
    pos.y += this.player.vy * dt;
    if (pos.y <= floor) {
      pos.y = floor;
      this.player.vy = 0;
    }
    this.collide(pos, RADIUS);

    if (this.reloadAt >= 0 && this.now - this.reloadAt > RELOAD_TIME) {
      const n = Math.min(MAG - this.hud.ammo, this.hud.reserve);
      this.hud.ammo += n;
      this.hud.reserve -= n;
      this.reloadAt = -1;
    }
    if (i.fire && this.reloadAt < 0 && this.now - this.shotAt > FIRE_GAP) this.shoot();
    const rest = (aiming ? 0.001 : 0.012) + (len > 0.05 ? 0.008 : 0);
    this.spread += (rest - this.spread) * Math.min(dt * 9, 1);
    this.ads += ((aiming ? 1 : 0) - this.ads) * Math.min(dt * 14, 1);
    if (this.now - this.hurtAt > 4) this.hud.hp = Math.min(100, this.hud.hp + dt * 30);
    Object.assign(this.hud, { reloading: this.reloadAt >= 0, aiming: this.ads > 0.6, uav: this.now < this.uavUntil });
  }

  private updateEnemies(dt: number) {
    if (this.now > this.flowAt) {
      this.flowAt = this.now + 0.35;
      this.updateFlow();
    }
    const W = HALF * 2;
    for (const e of this.enemies) {
      const p = e.group.position;
      if (e.deadAt >= 0) {
        const t = this.now - e.deadAt;
        e.group.rotation.x = Math.min(t * 5, 1) ** 2 * (Math.PI / 2); // falls on their back
        e.arms.rotation.x = -Math.min(t * 3, 1) * 1.5; // and the rifle drops
        p.y = t > 5 ? 0.15 - (t - 5) * 0.6 : Math.min(t, 0.15);
        continue;
      }
      const to = this.player.pos.clone().sub(p).setY(0);
      const dist = to.length();
      const sees = !this.dead && dist < 34 && this.sees(p);
      if (sees && e.seenAt < 0) {
        e.seenAt = this.now;
        e.nextShot = this.now + rand(0.6, 1.2);
      } else if (!sees) e.seenAt = -1;

      const move = V();
      if (sees && dist < 17) {
        // Holds ground and strafes
        if (Math.random() < dt * 0.6) e.strafe *= -1;
        move.set(-to.z, 0, to.x).normalize().multiplyScalar(e.strafe * 0.5);
        if (dist < 5) move.addScaledVector(to, -0.6 / dist);
      } else {
        const c = this.cell(p.x, p.z);
        let best = this.flow[c] < 0 ? 1e6 : this.flow[c];
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const x = (c % W) + dx;
          const z = Math.floor(c / W) + dz;
          if (x < 0 || z < 0 || x >= W || z >= W) continue;
          const f = this.flow[z * W + x];
          if (f < 0 || f >= best || (dx && dz && (this.blocked[z * W + x - dx] || this.blocked[(z - dz) * W + x]))) continue;
          best = f;
          move.set(x - HALF + 0.5 - p.x, 0, z - HALF + 0.5 - p.z).normalize();
        }
      }
      for (const o of this.enemies) {
        if (o === e || o.deadAt >= 0) continue;
        const away = p.clone().sub(o.group.position);
        const d = away.length();
        if (d < 1.3 && d > 0.01) move.addScaledVector(away, (1.3 - d) / d);
      }
      p.addScaledVector(move, e.speed * dt);
      this.collide(p, 0.35);
      p.y = 0;

      const pace = Math.min(move.length(), 1);
      e.walk += dt * 9 * pace;
      e.legs.forEach((l, i) => (l.rotation.x = Math.sin(e.walk + i * Math.PI) * 0.65 * pace));
      const face = sees ? Math.atan2(-to.x, -to.z) : Math.atan2(-move.x, -move.z);
      let turn = (face - e.group.rotation.y) % (Math.PI * 2);
      if (turn > Math.PI) turn -= Math.PI * 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      e.group.rotation.y += turn * Math.min(dt * 9, 1);

      e.flash.visible = this.now - e.firedAt < 0.05;
      if (sees && this.now > e.nextShot) {
        if (e.burst <= 0) e.burst = Math.ceil(rand(2, 4));
        e.burst--;
        e.nextShot = this.now + (e.burst ? 0.13 : rand(0.9, 2) - Math.min(this.hud.wave * 0.05, 0.5));
        e.firedAt = this.now;
        e.flash.rotation.z = rand(0, 3);
        this.sfx.shot(0.5 * (1 - dist / 45));
        const gun = e.flash.getWorldPosition(V());
        const moving = Math.hypot(this.input.x, this.input.y) > 0.3 ? 0.6 : 1;
        const hit = Math.random() < (0.52 - dist * 0.012) * moving;
        const at = this.eye().add(hit ? V(0, -0.35, 0) : V(rand(-1.2, 1.2), rand(-0.4, 0.9), rand(-1.2, 1.2)));
        this.tracer(gun, at);
        if (hit) this.hurt(7 + Math.min(this.hud.wave, 8) * 0.6, p);
      }
    }
    this.enemies = this.enemies.filter((e) => {
      const keep = e.deadAt < 0 || this.now - e.deadAt < 7;
      if (!keep) this.scene.remove(e.group);
      return keep;
    });
  }

  private updateEffects(dt: number) {
    this.grenadesOut = this.grenadesOut.filter((g) => {
      const p = g.mesh.position;
      g.vel.y -= 17 * dt;
      const step = g.vel.length() * dt;
      const dir = g.vel.clone().normalize();
      if (this.wallDistance(p, dir) < step + 0.1) {
        // Bounce off the ground, or straight back off a wall
        if (p.y < 0.35) g.vel.set(g.vel.x * 0.6, Math.abs(g.vel.y) * 0.35, g.vel.z * 0.6);
        else g.vel.multiplyScalar(-0.3);
      } else p.addScaledVector(g.vel, dt);
      p.y = Math.max(p.y, 0.09);
      if (this.now < g.boomAt) return true;
      this.scene.remove(g.mesh);
      g.mesh.geometry.dispose();
      this.explode(p.clone().setY(Math.max(p.y, 0.3)));
      return false;
    });
    this.puffs = this.puffs.filter((f) => {
      const t = (this.now - f.born) / f.life;
      f.vel.y -= 5 * dt;
      f.mesh.position.addScaledVector(f.vel, dt);
      f.mesh.scale.addScalar(f.grow * dt);
      (f.mesh.material as THREE.Material).opacity = Math.max(1 - t, 0);
      if (t < 1) return true;
      this.scene.remove(f.mesh);
      (f.mesh.material as THREE.Material).dispose();
      return false;
    });
    this.tracers = this.tracers.filter((t) => {
      if (this.now < t.until) return true;
      this.scene.remove(t.line);
      t.line.geometry.dispose();
      (t.line.material as THREE.Material).dispose();
      return false;
    });
  }

  private placeCameras(dt: number) {
    const { pos, yaw, pitch } = this.player;
    const a = this.ads;
    this.kick = Math.max(this.kick - dt * 11, 0);
    const sway = Math.sin(this.bob) * 0.02;
    this.camera.position.set(pos.x, pos.y + (this.dead ? 0.35 : EYE + Math.abs(sway) * (1 - a)), pos.z);
    this.camera.rotation.set(pitch + this.kick * 0.004, yaw, this.dead ? 0.7 : 0, "YXZ");
    const portrait = this.camera.aspect < 1;
    this.camera.fov = (portrait ? 88 : 72) - a * 24;
    this.camera.updateProjectionMatrix();

    const r = this.reloadAt < 0 ? 0 : Math.sin((Math.min(this.now - this.reloadAt, RELOAD_TIME) / RELOAD_TIME) * Math.PI);
    const run = this.input.sprint && this.input.y > 0.3 && !this.input.fire && !this.input.aim ? 1 : 0;
    const hipX = portrait ? 0.08 : 0.19;
    this.gun.position.set(
      hipX * (1 - a) + sway * 0.3 * (1 - a),
      -0.19 * (1 - a) - 0.079 * a - Math.abs(Math.cos(this.bob)) * 0.008 * (1 - a) - r * 0.13 - run * 0.03,
      -0.5 + this.kick * 0.028,
    );
    this.gun.rotation.set(this.kick * 0.02 * (1 - a) + r * 0.5, run * 0.5, r * 0.5);
    this.gun.visible = this.running && !this.dead;
    const flash = this.now - this.shotAt < 0.04 && this.kick > 0.3;
    this.muzzle.visible = flash;
    if (flash) this.muzzle.rotation.z = rand(0, 3);
    this.muzzleLight.intensity = flash ? 30 : 0;
    this.muzzleLight.position.copy(this.camera.position).addScaledVector(this.aimDir(0), 1);
  }

  private frame = (ms: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min((ms - this.last) / 1000 || 0, 0.05);
    this.last = ms;
    if (this.running) {
      this.now += dt;
      if (!this.dead) {
        this.updateWave();
        this.updatePlayer(dt);
      }
      this.updateEnemies(dt);
      this.updateEffects(dt);
      this.onHud(this.hud);
    } else if (!this.hud.wave) this.player.yaw = Math.sin(ms / 9000) * 0.5; // slow pan behind the menu
    this.placeCameras(this.running ? dt : 0);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.clearDepth();
    this.renderer.render(this.gunScene, this.gunCamera);
  };

  /** Enemy dots for the minimap, relative to the player and turned to face up. */
  radar() {
    const { pos, yaw } = this.player;
    return this.enemies
      .filter((e) => e.deadAt < 0 && (this.now < this.uavUntil || this.now - e.firedAt < 1.5))
      .map((e) => this.toRadar(e.group.position.x - pos.x, e.group.position.z - pos.z, yaw));
  }

  walls() {
    return this.boxes.filter((b) => b.min.y < 1);
  }

  private toRadar(x: number, z: number, yaw: number) {
    return { x: x * Math.cos(yaw) - z * Math.sin(yaw), y: x * Math.sin(yaw) + z * Math.cos(yaw) };
  }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = this.gunCamera.aspect = w / h;
    this.gunCamera.updateProjectionMatrix();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.sfx.close();
    for (const s of [this.scene, this.gunScene]) {
      s.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of m.material ? [m.material].flat() : []) {
          (x as THREE.MeshBasicMaterial).map?.dispose();
          x.dispose();
        }
      });
    }
    this.renderer.dispose();
  }
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Engine, type GameEvent, type Hud } from "./engine";
import TouchControls from "./touch-controls";

const BEST_KEY = "game-best-score";
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

type Screen = "menu" | "play" | "pause" | "over" | "error";
type Note = { id: number; event: GameEvent };

const CONTROLS = [
  ["WASD", "Move"],
  ["Mouse", "Look"],
  ["Left click", "Fire"],
  ["Right click", "Aim"],
  ["Shift", "Sprint"],
  ["Space", "Jump"],
  ["R", "Reload"],
  ["G", "Grenade"],
  ["M", "Mute"],
  ["Esc", "Pause"],
];

/** Minimap and compass, redrawn every frame. */
function drawInstruments(e: Engine, m?: CanvasRenderingContext2D | null, c?: CanvasRenderingContext2D | null) {
  if (m) {
    const { pos, yaw } = e.player;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, 280, 280);
    m.translate(140, 140);
    m.save();
    m.rotate(yaw);
    m.scale(5.6, 5.6);
    m.translate(-pos.x, -pos.z);
    m.fillStyle = "rgba(255,255,255,.3)";
    for (const b of e.walls()) m.fillRect(b.min.x, b.min.z, b.max.x - b.min.x, b.max.z - b.min.z);
    m.restore();
    m.fillStyle = "#ff4530";
    for (const d of e.radar()) {
      const r = Math.min(1, 23 / (Math.hypot(d.x, d.y) || 1)) * 5.6; // far enemies sit on the edge
      m.beginPath();
      m.arc(d.x * r, d.y * r, 7, 0, 7);
      m.fill();
    }
    m.fillStyle = "#ffd27a";
    m.beginPath();
    m.moveTo(0, -12);
    m.lineTo(8, 9);
    m.lineTo(0, 4);
    m.lineTo(-8, 9);
    m.fill();
  }
  if (c) {
    c.clearRect(0, 0, 640, 56);
    c.textAlign = "center";
    c.font = "600 24px sans-serif";
    const deg = (-e.player.yaw * 180) / Math.PI;
    for (let a = 0; a < 360; a += 15) {
      const off = ((((a - deg) % 360) + 540) % 360) - 180;
      if (Math.abs(off) > 75) continue;
      const x = 320 + off * 4.2;
      c.fillStyle = `rgba(255,255,255,${1 - Math.abs(off) / 80})`;
      if (a % 45) c.fillRect(x - 1, 10, 2, 12);
      else c.fillText(["N", "NE", "E", "SE", "S", "SW", "W", "NW"][a / 45], x, 26);
    }
    c.fillStyle = "#ffd27a";
    c.fillRect(318, 36, 4, 12);
  }
}

export default function Game({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const compass = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine>();
  const screenRef = useRef<Screen>("menu");
  const [screen, setScreenState] = useState<Screen>("menu");
  const [hud, setHud] = useState<Hud>();
  const [notes, setNotes] = useState<Note[]>([]);
  const [muted, setMuted] = useState(false);
  const [best, setBest] = useState(readBest);
  const [result, setResult] = useState({ score: 0, wave: 0, kills: 0, record: false });
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
  }, []);

  const lock = useCallback(() => {
    if (touch) return;
    // Browsers refuse the lock right after Esc. The game still plays, and the next click tries again.
    try {
      const p = canvas.current?.requestPointerLock() as unknown as Promise<void> | undefined;
      p?.catch?.(() => {});
    } catch {}
  }, [touch]);

  const play = (fresh: boolean) => {
    if (fresh) {
      setNotes([]);
      engine.current?.start();
    } else engine.current?.resume();
    (document.activeElement as HTMLElement | null)?.blur();
    setScreen("play");
    lock();
  };

  const pause = useCallback(() => {
    if (screenRef.current !== "play") return;
    engine.current?.pause();
    setScreen("pause");
    document.exitPointerLock?.();
  }, [setScreen]);

  const toggleMute = useCallback(() => setMuted(engine.current?.sfx.toggle() ?? false), []);

  // Engine, HUD and events
  useEffect(() => {
    let lastKey = "";
    let nextId = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const onHud = (h: Hud) => {
      if (engine.current) drawInstruments(engine.current, map.current?.getContext("2d"), compass.current?.getContext("2d"));
      const next = { ...h, hp: Math.round(h.hp) };
      const key = JSON.stringify(next);
      if (key === lastKey) return;
      lastKey = key;
      setHud(next);
    };
    const onEvent = (event: GameEvent) => {
      if (event.type === "over") {
        const record = event.score > readBest();
        if (record) {
          try {
            localStorage.setItem(BEST_KEY, String(event.score));
          } catch {}
          setBest(event.score);
        }
        setResult({ ...event, record });
        setScreen("over");
        document.exitPointerLock?.();
        return;
      }
      const id = nextId++;
      setNotes((n) => [...n.slice(-14), { id, event }]);
      const t = setTimeout(
        () => {
          timers.delete(t);
          setNotes((n) => n.filter((x) => x.id !== id));
        },
        { hit: 220, hurt: 900, points: 1300, banner: 2600, feed: 4000 }[event.type],
      );
      timers.add(t);
    };

    const el = canvas.current!;
    let e: Engine;
    try {
      e = new Engine(el, onHud, onEvent);
    } catch {
      setScreen("error");
      return;
    }
    e.assist = touch;
    engine.current = e;
    (el as HTMLCanvasElement & { engine?: Engine }).engine = e; // handy for debugging from the console
    const resize = new ResizeObserver(() => e.resize());
    resize.observe(el);
    return () => {
      resize.disconnect();
      timers.forEach(clearTimeout);
      engine.current = undefined;
      e.dispose();
    };
  }, [setScreen, touch]);

  // Keyboard and mouse. Listening on window first keeps them away from the 3D keyboard and the right-click menu.
  useEffect(() => {
    const keys = new Set<string>();
    const on = (...k: string[]) => (k.some((x) => keys.has(x)) ? 1 : 0);
    const key = (ev: KeyboardEvent) => {
      ev.stopImmediatePropagation();
      const down = ev.type === "keydown";
      const first = down && !ev.repeat;
      if (down) keys.add(ev.code);
      else keys.delete(ev.code);
      const playing = screenRef.current === "play";
      if (first && ev.code === "KeyM") toggleMute();
      if (first && ev.code === "Escape") return playing ? pause() : onClose();
      if (down && ev.code === "Tab") {
        // Keep focus inside the game
        ev.preventDefault();
        const items = Array.from(root.current?.querySelectorAll<HTMLElement>("button") ?? []);
        const at = items.indexOf(document.activeElement as HTMLElement);
        const next = ev.shiftKey ? (at <= 0 ? items.length : at) - 1 : (at + 1) % items.length;
        if (!playing) items[next]?.focus();
        return;
      }
      const e = engine.current;
      if (!playing || !e) return;
      if (!ev.ctrlKey && !ev.metaKey && !/^F\d/.test(ev.code)) ev.preventDefault();
      e.input.x = on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft");
      e.input.y = on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown");
      e.input.sprint = !!on("ShiftLeft", "ShiftRight");
      if (!first) return;
      if (ev.code === "KeyR") e.reload();
      if (ev.code === "KeyG") e.throwGrenade();
      if (ev.code === "Space") e.input.jump = true;
    };
    const mouse = (ev: MouseEvent) => {
      ev.stopPropagation();
      const e = engine.current;
      if (!e || touch || screenRef.current !== "play") return;
      if (ev.type === "mousemove") return e.look(ev.movementX, ev.movementY);
      const down = ev.type === "mousedown";
      if (down && !document.pointerLockElement) lock();
      if (ev.button === 0) e.input.fire = down;
      if (ev.button === 2) e.input.aim = down;
    };
    const menu = (ev: Event) => {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    };
    const lockChange = () => {
      if (!document.pointerLockElement) pause();
    };
    const leave = () => {
      keys.clear();
      pause();
    };
    const off = new AbortController();
    const opts = { capture: true, signal: off.signal };
    for (const t of ["mousedown", "mouseup", "mousemove"] as const) window.addEventListener(t, mouse, opts);
    for (const t of ["keydown", "keyup"] as const) window.addEventListener(t, key, opts);
    window.addEventListener("contextmenu", menu, opts);
    window.addEventListener("blur", leave, { signal: off.signal });
    document.addEventListener("visibilitychange", () => document.hidden && leave(), opts);
    document.addEventListener("pointerlockchange", lockChange, opts);
    return () => off.abort();
  }, [lock, onClose, pause, toggleMute, touch]);

  // Freeze the page behind the game, including the 3D keyboard
  useEffect(() => {
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("game-toggle", { detail: true }));
    return () => {
      style.overflow = before;
      document.exitPointerLock?.();
      window.dispatchEvent(new CustomEvent("game-toggle", { detail: false }));
    };
  }, []);

  const of = <T extends GameEvent["type"]>(type: T) =>
    notes.filter((n) => n.event.type === type) as unknown as { id: number; event: Extract<GameEvent, { type: T }> }[];
  const [hit] = of("hit").slice(-1);
  const [banner] = of("banner").slice(-1);
  const playing = screen === "play";
  const bestText = best.toLocaleString("en-US");

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Shooting game"
      data-lenis-prevent
      className={cn("fixed inset-0 z-[10000] touch-none select-none overflow-hidden bg-black font-sans text-white [-webkit-touch-callout:none]", playing && !touch && "cursor-none")}
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />

      {hud && screen !== "menu" && (
        <div className="pointer-events-none absolute inset-0 [text-shadow:0_1px_3px_rgb(0_0_0/.8)]">
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{ opacity: 1 - hud.hp / 100, background: "radial-gradient(ellipse at center, transparent 35%, rgb(150 10 0 / .85))" }}
          />
          <canvas ref={compass} width={640} height={56} className="absolute left-1/2 top-4 hidden w-80 -translate-x-1/2 md:block" />

          <div className={cn("absolute left-3 top-3 md:left-6 md:top-6", !playing && "hidden")}>
            <canvas ref={map} width={280} height={280} className="h-24 w-24 rounded-full border border-white/30 bg-black/50 md:h-36 md:w-36" />
            {hud.uav && <p className="mt-1 text-center text-xs font-bold text-[#ffd27a]">UAV online</p>}
          </div>

          <div className={cn("absolute right-3 text-right md:right-6", touch ? "top-16" : "top-6", !playing && "hidden")}>
            <p className="font-display text-xl tabular-nums md:text-3xl">{hud.score.toLocaleString("en-US")}</p>
            <p className="text-xs md:text-sm">
              Wave {Math.max(hud.wave, 1)}, {hud.left} left
            </p>
            <p className="text-xs md:text-sm">Streak {hud.streak}</p>
          </div>

          {/* Crosshair, hit marker, damage direction and points */}
          {playing && (
            <div className="absolute left-1/2 top-1/2">
              {!hud.aiming &&
                [0, 90, 180, 270].map((a) => (
                  <i key={a} className="absolute -left-px -top-px h-2.5 w-0.5 bg-white shadow-[0_0_2px_#000]" style={{ transform: `rotate(${a}deg) translateY(-16px)`, transformOrigin: "1px 1px" }} />
                ))}
              {hit &&
                [45, 135, 225, 315].map((a) => (
                  <i key={a} className={cn("absolute -left-px -top-px h-3 w-0.5", hit.event.kill ? "bg-red-500" : "bg-white")} style={{ transform: `rotate(${a}deg) translateY(-19px)`, transformOrigin: "1px 1px" }} />
                ))}
              {of("hurt").map(({ id, event }) => (
                <i key={id} className="absolute -left-12 -top-36 h-36 w-24 origin-bottom" style={{ transform: `rotate(${event.angle}rad)` }}>
                  <b className="block h-3 rounded-t-[100%] border-t-4 border-red-600" />
                </i>
              ))}
              <div className="absolute left-12 top-8 w-40 text-sm font-bold">
                {of("points")
                  .slice(-3)
                  .map(({ id, event }) => (
                    <p key={id} className="animate-in fade-in slide-in-from-left-2">
                      <span className="text-[#ffd27a]">+{event.points}</span> {event.text}
                    </p>
                  ))}
              </div>
            </div>
          )}

          {banner && playing && (
            <div key={banner.id} className="absolute inset-x-0 top-[22%] animate-in fade-in zoom-in-95 text-center duration-300">
              <p className="font-display text-3xl uppercase md:text-5xl">{banner.event.title}</p>
              <p className="mt-1 text-sm md:text-base">{banner.event.sub}</p>
            </div>
          )}

          {/* Kill feed */}
          {playing && (
            <div className="absolute bottom-6 left-6 hidden space-y-1 text-sm md:block">
              {of("feed")
                .slice(-4)
                .map(({ id, event }) => (
                  <p key={id} className="animate-in fade-in slide-in-from-left-3">
                    <b className="text-[#ffd27a]">You</b> [{event.text}
                    {event.headshot && ", headshot"}] <b className="text-red-400">Hostile</b>
                  </p>
                ))}
            </div>
          )}

          <div className={cn("absolute text-right", touch ? "right-3 top-32" : "bottom-6 right-6", !playing && "hidden")}>
            <p className="font-display tabular-nums">
              <span className={cn("text-3xl md:text-5xl", hud.ammo <= 8 && "text-red-400")}>{hud.ammo}</span>
              <span className="text-base text-white/80 md:text-xl"> / {hud.reserve}</span>
            </p>
            <p className="text-xs md:text-sm">
              {hud.reloading ? "Reloading" : hud.ammo <= 8 && hud.reserve && !touch ? "Press R to reload" : `${hud.grenades} grenade${hud.grenades === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
      )}

      {touch && playing && <TouchControls engine={engine} aiming={!!hud?.aiming} />}

      {!playing && (
        <div className="absolute inset-0 flex touch-auto overflow-y-auto bg-gradient-to-r from-black/90 via-black/60 to-black/20 px-6 py-16 md:px-20">
          <div className="my-auto max-w-lg">
            {screen === "error" ? (
              <Title text="No 3D here" sub="This browser could not start WebGL, which the game needs. Try another browser, or turn on hardware acceleration." />
            ) : screen === "over" ? (
              <>
                <Title text="Killed in action" sub={result.record ? "New best score!" : `Best score: ${bestText}`} />
                <dl className="mt-6 flex gap-8">
                  {[
                    ["Score", result.score.toLocaleString("en-US")],
                    ["Kills", result.kills],
                    ["Wave", result.wave],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-col-reverse">
                      <dt className="text-sm text-white/75">{k}</dt>
                      <dd className="font-display text-3xl tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : screen === "pause" ? (
              <Title text="Paused" sub="The yard is holding. For now." />
            ) : (
              <Title text="Operation Deadline" sub={`Hold the shipping yard against endless waves. Every five kills calls in a UAV.${best ? ` Best score: ${bestText}.` : ""}`} />
            )}
            <div className="mt-8 flex flex-col items-start gap-1">
              {screen === "pause" && <MenuButton onClick={() => play(false)}>Resume</MenuButton>}
              {screen !== "error" && <MenuButton onClick={() => play(true)}>{screen === "menu" ? "Deploy" : screen === "over" ? "Redeploy" : "Restart"}</MenuButton>}
              <MenuButton onClick={onClose}>Back to portfolio</MenuButton>
            </div>
            {(screen === "menu" || screen === "pause") &&
              (touch ? (
                <p className="mt-8 text-sm text-white/80">Left thumb moves, right thumb looks. Push all the way forward to sprint.</p>
              ) : (
                <dl className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-1.5 text-sm">
                  {CONTROLS.map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-white/15 pb-1">
                      <dt className="text-white/75">{v}</dt>
                      <dd className="font-semibold">{k}</dd>
                    </div>
                  ))}
                </dl>
              ))}
          </div>
        </div>
      )}

      {(touch || !playing) && (
        <div className="absolute right-3 top-3 flex gap-2 md:right-6 md:top-6">
          <IconButton label={muted ? "Turn sound on" : "Mute"} onClick={toggleMute}>
            {muted ? <VolumeX /> : <Volume2 />}
          </IconButton>
          <IconButton label={playing ? "Pause" : "Close game"} onClick={playing ? pause : onClose}>
            <X />
          </IconButton>
        </div>
      )}
    </div>,
    document.body,
  );
}

function Title({ text, sub }: { text: string; sub: string }) {
  return (
    <>
      <h2 className="font-display text-4xl uppercase leading-none md:text-6xl">{text}</h2>
      <p className="mt-4 max-w-md text-base text-white/85">{sub}</p>
    </>
  );
}

function MenuButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="-ml-4 border-l-4 border-transparent px-3 py-2 text-left font-display text-xl uppercase transition-colors hover:border-[#ffd27a] hover:bg-white/10 focus-visible:border-[#ffd27a] focus-visible:bg-white/10 focus-visible:outline-none md:text-2xl"
    >
      {children}
    </button>
  );
}

function IconButton({ label, children, onClick }: { label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/30 bg-black/40 hover:bg-black/70">
      {children}
    </button>
  );
}

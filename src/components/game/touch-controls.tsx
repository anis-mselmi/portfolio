"use client";
import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Bomb, Crosshair, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Engine } from "./engine";

const STICK = 48; // how far the joystick travels, in pixels

export default function TouchControls({ engine, aiming }: { engine: { current?: Engine }; aiming: boolean }) {
  const [stick, setStick] = useState<{ x: number; y: number; dx: number; dy: number }>();
  const movePointer = useRef<number>();
  const looks = useRef(new Map<number, { x: number; y: number }>());

  const startLook = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const look = (e: PointerEvent) => {
    const p = looks.current.get(e.pointerId);
    if (!p) return;
    engine.current?.look((e.clientX - p.x) * 2.6, (e.clientY - p.y) * 2.6);
    looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const endLook = (e: PointerEvent) => void looks.current.delete(e.pointerId);
  const fire = (on: boolean) => {
    if (engine.current) engine.current.input.fire = on;
  };
  const release = (e: PointerEvent) => {
    if (e.pointerId !== movePointer.current) return;
    movePointer.current = undefined;
    setStick(undefined);
    if (engine.current) Object.assign(engine.current.input, { x: 0, y: 0, sprint: false });
  };
  const stopFire = (e: PointerEvent) => {
    endLook(e);
    fire(false);
  };
  const round = "absolute flex touch-none items-center justify-center rounded-full border-2 border-white/50 bg-black/35 active:bg-white/30";

  return (
    <>
      <div
        className="absolute bottom-0 left-0 top-28 w-1/2 touch-none"
        onPointerDown={(e) => {
          if (movePointer.current !== undefined) return;
          movePointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          setStick({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
        }}
        onPointerMove={(e) => {
          if (e.pointerId !== movePointer.current || !stick) return;
          const x = e.clientX - stick.x;
          const y = e.clientY - stick.y;
          const k = 1 / Math.max(Math.hypot(x, y), STICK);
          setStick({ ...stick, dx: x * k * STICK, dy: y * k * STICK });
          if (engine.current) Object.assign(engine.current.input, { x: x * k, y: -y * k, sprint: -y * k > 0.92 });
        }}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <div className="absolute bottom-0 right-0 top-28 w-1/2 touch-none" onPointerDown={startLook} onPointerMove={look} onPointerUp={endLook} onPointerCancel={endLook} />
      <div
        className="pointer-events-none absolute -ml-12 -mt-12 h-24 w-24 rounded-full border-2 border-white/40 bg-black/25"
        style={stick ? { left: stick.x, top: stick.y } : { left: 84, bottom: 48 }}
      >
        <div className="absolute left-7 top-7 h-9 w-9 rounded-full bg-white/60" style={{ transform: `translate(${stick?.dx ?? 0}px, ${stick?.dy ?? 0}px)` }} />
      </div>
      {/* Dragging from the fire button also aims */}
      <button
        aria-label="Fire"
        className={cn(round, "bottom-14 right-5 h-20 w-20 bg-red-700/50")}
        onPointerDown={(e) => {
          startLook(e);
          fire(true);
        }}
        onPointerMove={look}
        onPointerUp={stopFire}
        onPointerCancel={stopFire}
      >
        <Crosshair className="h-9 w-9" />
      </button>
      <button
        aria-label="Aim"
        aria-pressed={aiming}
        className={cn(round, "bottom-[9.5rem] right-8 h-14 w-14 text-xs font-bold", aiming && "bg-white/30")}
        onPointerDown={() => {
          if (engine.current) engine.current.input.aim = !engine.current.input.aim;
        }}
      >
        Aim
      </button>
      <button aria-label="Reload" className={cn(round, "bottom-28 right-28 h-12 w-12")} onPointerDown={() => engine.current?.reload()}>
        <RotateCw className="h-5 w-5" />
      </button>
      <button aria-label="Throw grenade" className={cn(round, "bottom-11 right-28 h-12 w-12")} onPointerDown={() => engine.current?.throwGrenade()}>
        <Bomb className="h-5 w-5" />
      </button>
    </>
  );
}

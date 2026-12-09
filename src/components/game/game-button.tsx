"use client";
import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Gamepad2 } from "lucide-react";
import { Button } from "../ui/button";

// three.js and the game only download when someone presses the button
const Game = dynamic(() => import("./game"), { ssr: false });

export default function GameButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setOpen(true)}
        aria-label="Play the shooting game"
        title="Play the shooting game"
        className="relative h-11 w-12 shrink-0 rounded-lg border-2 border-white/30 bg-background/20 p-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:bg-background/80 max-md:mr-1 max-md:origin-right max-md:scale-[.82] md:mr-4"
      >
        <Gamepad2 className="h-6 w-6" />
      </Button>
      {open && <Game onClose={close} />}
    </>
  );
}

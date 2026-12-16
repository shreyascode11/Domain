"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useLevelStore } from "@/lib/store";
import { solidsFrom } from "@/lib/physics";
import { sound } from "@/lib/audio";
import { fx } from "@/lib/fx";
import { domPos } from "./Player";

/** At most this many gems, so a page full of new elements doesn't become a field of them. */
const MAX_GEMS = 16;
const SAME = 0.05;
/** How close Dom's middle must come to a gem to take it. */
const PICKUP_X = 0.45;

type Box = { l: number; r: number; top: number; bottom: number };
type Gem = { key: string; x: number; y: number; label: string };

const sameBox = (a: Box, b: Box) => Math.abs(a.l - b.l) < SAME && Math.abs(a.r - b.r) < SAME && Math.abs(a.top - b.top) < SAME && Math.abs(a.bottom - b.bottom) < SAME;

/** One gem: a spinning, bobbing crystal. */
function GemMesh({ x, y, seed }: { x: number; y: number; seed: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const t = clock.elapsedTime + seed;
    m.rotation.y = t * 2.2;
    m.position.y = y + Math.sin(t * 3) * 0.07;
  });
  return (
    <mesh ref={ref} position={[x, y, 0]} castShadow>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#8be9ff" emissive="#5fdcff" emissiveIntensity={2.2} toneMapped={false} roughness={0.2} metalness={0.3} />
    </mesh>
  );
}

/**
 * Code gems: every block your edit made or moved — compared with the page
 * as the level opened — carries a gem. Walk into it and it names the
 * element you wrote, so the reward is made out of your own code.
 */
export function CodeGems() {
  const objects = useLevelStore((s) => s.worldObjects);
  const loadToken = useLevelStore((s) => s.levelLoadToken);
  const measured = useLevelStore((s) => s.measuredLoadToken);
  const collected = useLevelStore((s) => s.gemsCollected);
  const playing = useLevelStore((s) => s.phase === "playing");
  const [baseline, setBaseline] = useState<{ token: number; boxes: Box[] } | null>(null);
  const [popups, setPopups] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const popupId = useRef(0);

  // The page as the level opened: taken from its first measurement.
  if (measured === loadToken && baseline?.token !== loadToken) {
    setBaseline({ token: loadToken, boxes: solidsFrom(objects) });
  }

  const gems = useMemo<Gem[]>(() => {
    const base = baseline;
    if (!base || base.token !== loadToken || measured !== loadToken) return [];
    const out: Gem[] = [];
    for (const o of objects) {
      if (!o.isLeaf || !o.visible || o.classList.includes("start") || o.classList.includes("goal")) continue;
      const box = { l: o.position[0] - o.size[0] / 2, r: o.position[0] + o.size[0] / 2, top: o.position[1] + o.size[1] / 2, bottom: o.position[1] - o.size[1] / 2 };
      if (base.boxes.some((b) => sameBox(b, box))) continue;
      out.push({ key: o.key, x: o.position[0], y: box.top + 0.5, label: o.inspect.selector });
      if (out.length >= MAX_GEMS) break;
    }
    return out;
  }, [objects, loadToken, measured, baseline]);

  useEffect(() => {
    useLevelStore.getState().setGemTotal(gems.length);
  }, [gems.length]);

  useFrame(() => {
    if (!playing || domPos.token !== loadToken) return;
    for (const g of gems) {
      if (collected.includes(g.key)) continue;
      if (Math.abs(domPos.x - g.x) > PICKUP_X || g.y < domPos.feet - 0.2 || g.y > domPos.feet + 1.4) continue;
      useLevelStore.getState().collectGem(g.key);
      sound.gem();
      fx.emit({ kind: "gem", x: g.x, y: g.y });
      const id = ++popupId.current;
      setPopups((p) => [...p, { id, x: g.x, y: g.y, text: g.label }]);
      setTimeout(() => setPopups((p) => p.filter((q) => q.id !== id)), 1100);
    }
  });

  return (
    <group>
      {gems.map((g, i) => (collected.includes(g.key) ? null : <GemMesh key={g.key} x={g.x} y={g.y} seed={i * 0.7} />))}
      {popups.map((p) => (
        <Html key={p.id} position={[p.x, p.y + 0.3, 0]} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
          <div className="gem-pop whitespace-nowrap rounded-full border border-teal-400/70 bg-ink-950/90 px-2.5 py-1 font-mono text-[12.5px] font-bold text-teal-300 shadow-lg">
            + &lt;<span className="text-gold-300">{p.text}</span>&gt;
          </div>
        </Html>
      ))}
    </group>
  );
}

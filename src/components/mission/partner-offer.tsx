"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CoreRings, NodeBox, Packet, anchor, edgePath, type DiagramLayout } from "./flow-diagram";
import { Lamp } from "./primitives";

type Card = { id: string; name: string; text: string };

const TOUR_MS = 2800;
const RESUME_MS = 9000;

function motionReduced(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motionProfile === "reduced"
  );
}

function useTour(length: number, paused: () => boolean, start = 0) {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [index, setIndex] = useState(start);
  useEffect(() => {
    if (motionReduced() || length < 2) return;
    const id = window.setInterval(() => {
      if (pausedRef.current()) return;
      setIndex((current) => (current + 1) % length);
    }, TOUR_MS);
    return () => window.clearInterval(id);
  }, [length]);
  return [index, setIndex] as const;
}

function Orbit({
  cards,
  active,
  onActivate,
}: {
  cards: Card[];
  active: string;
  onActivate: (key: string) => void;
}) {
  const layout: DiagramLayout = {
    width: 560,
    height: 420,
    core: { x: 280, y: 214, r: 48 },
    nodeW: 188,
    nodeH: 36,
    nodes: [
      { key: cards[0]?.id ?? "a", label: cards[0]?.name ?? "", x: 280, y: 42 },
      { key: cards[1]?.id ?? "b", label: cards[1]?.name ?? "", x: 118, y: 360 },
      { key: cards[2]?.id ?? "c", label: cards[2]?.name ?? "", x: 442, y: 360 },
    ],
  };
  const { width, height, core, nodes, nodeW, nodeH } = layout;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto w-full max-w-[34rem]" role="img" aria-label="Synaplan">
      {nodes.map((node, i) => {
        const from = anchor(node, core, nodeW, nodeH);
        const path = edgePath(from, core);
        const isActive = active === node.key;
        return (
          <g key={node.key}>
            <path d={path} className="mc-topo-edge" data-active={isActive ? "true" : undefined} />
            <Packet
              path={path}
              dur={isActive ? "1.8s" : `${4.2 + i * 0.4}s`}
              begin={`${i * 0.4}s`}
              color={isActive ? "var(--mc-cyan)" : "var(--mc-blue-soft)"}
              r={isActive ? 3.6 : 2.2}
            />
            {isActive ? <Packet path={path} dur="2.1s" begin="0.6s" color="var(--mc-green)" r={2.8} reverse /> : null}
          </g>
        );
      })}
      <g
        role="button"
        tabIndex={0}
        aria-label="Synaplan"
        aria-pressed={active === "synaplan"}
        onPointerEnter={() => onActivate("synaplan")}
        onFocus={() => onActivate("synaplan")}
        onClick={() => onActivate("synaplan")}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onActivate("synaplan");
          }
        }}
        style={{ cursor: "pointer", outline: "none" }}
      >
        <CoreRings x={core.x} y={core.y} r={core.r} label="Synaplan" />
      </g>
      {nodes.map((node) => (
        <NodeBox key={node.key} node={node} w={nodeW} h={nodeH} active={active === node.key} onActivate={onActivate} interactive />
      ))}
    </svg>
  );
}

/** Three systems around Synaplan. Packets move; hovering a system holds it. */
export function PartnerOrbit({ cards, note }: { cards: Card[]; note: string }) {
  const keys = ["synaplan", ...cards.map((card) => card.id)];
  const last = useRef(0);
  const [index, setIndex] = useTour(keys.length, () => Date.now() - last.current < RESUME_MS, 1);
  const active = keys[index] ?? "synaplan";
  const card = cards.find((item) => item.id === active);

  const activate = (key: string) => {
    last.current = Date.now();
    const next = keys.indexOf(key);
    if (next >= 0) setIndex(next);
  };

  return (
    <div className="mc-card mc-frame p-3 sm:p-5">
      <Orbit cards={cards} active={active} onActivate={activate} />
      <div className="mt-2 flex min-h-[4.5rem] items-start gap-3 border-t border-[var(--mc-line)] pt-3">
        <span className="mc-chip shrink-0">
          <Lamp tone={active === "synaplan" ? "blue" : "green"} pulse />
          {card?.name ?? "Synaplan"}
        </span>
        <p className="text-base leading-relaxed" aria-live="polite">
          {card?.text ?? note}
        </p>
      </div>
    </div>
  );
}

function ChannelFrame({ card }: { card: Card }) {
  const lines = card.text.split(/(?<=[.!?])\s+/).filter(Boolean);
  return (
    <div className="mc-terminal" aria-hidden>
      <div className="mc-terminal-bar">
        <Lamp tone="green" pulse />
        <Lamp tone="amber" />
        <Lamp tone="blue" />
        <span className="ml-1">{card.name}</span>
      </div>
      <div className="mc-terminal-body space-y-3">
        {lines.map((line, lineIndex) => (
          <p key={line} className="border-l-2 pl-3" style={{ borderColor: lineIndex === 0 ? "var(--mc-cyan)" : "var(--mc-line-strong)" }}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

/** One subject at a time. Radios keep working when script is still loading. */
export function PartnerSwitch({
  cards,
  label,
  sketch = false,
}: {
  cards: Card[];
  label: string;
  sketch?: boolean;
}) {
  const reactId = useId();
  const group = `${reactId}-pick`;

  return (
    <div className="mc-pick">
      <div className="mc-tabs" role="tablist" aria-label={label}>
        {cards.map((item, itemIndex) => (
          <label key={item.id} className="mc-tab">
            <input
              className="mc-pick-input"
              type="radio"
              name={group}
              value={item.id}
              defaultChecked={itemIndex === 0}
            />
            {item.name}
          </label>
        ))}
      </div>
      <div className="mc-pick-panels">
        {cards.map((card) => (
          <div key={card.id} className="mc-pick-panel mt-6 items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="mc-section-num">{card.id}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">{card.name}</h3>
              <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed">{card.text}</p>
            </div>
            {sketch ? <ChannelFrame card={card} /> : <OrbitMark name={card.name} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function OrbitMark({ name }: { name: string }) {
  return (
    <div className="mc-card mc-frame flex min-h-40 items-center justify-center p-8" aria-hidden>
      <div className="relative grid h-36 w-36 place-items-center">
        <span className="absolute inset-0 rounded-full border border-[var(--mc-line-strong)]" />
        <span className="mc-core-ring absolute inset-3 rounded-full border border-dashed border-[var(--mc-cyan)]" />
        <span className="mc-chip">
          <Lamp tone="blue" pulse />
          {name}
        </span>
      </div>
    </div>
  );
}

/** All three steps stay readable. One of them is lit, then the next. */
export function StepRail({ steps }: { steps: Card[] }) {
  const [index, setIndex] = useTour(steps.length, () => false);
  const [held, setHeld] = useState<number | null>(null);
  const shown = held ?? index;

  useEffect(() => {
    if (held === null) return;
    const id = window.setTimeout(() => setHeld(null), RESUME_MS);
    return () => window.clearTimeout(id);
  }, [held]);

  return (
    <div>
      <div className="mb-6 h-px w-full bg-[var(--mc-line)]" aria-hidden>
        <div
          className="h-px bg-[var(--mc-cyan)] transition-[width] duration-700"
          style={{ width: `${((shown + 1) / Math.max(steps.length, 1)) * 100}%` }}
        />
      </div>
      <ol className="grid gap-3 lg:grid-cols-3">
        {steps.map((step, stepIndex) => {
          const active = stepIndex === shown;
          return (
            <li key={step.id}>
              <button
                type="button"
                className="mc-card h-full w-full text-left"
                aria-current={active ? "step" : undefined}
                onClick={() => setHeld(stepIndex)}
                onFocus={() => setHeld(stepIndex)}
                style={active ? { borderColor: "var(--mc-cyan)" } : undefined}
              >
                <span className="flex items-center gap-2">
                  <Lamp tone={active ? "blue" : "green"} pulse={active} />
                  <span className="mc-section-num">{step.id}</span>
                </span>
                <span className="mt-3 block text-base font-semibold">{step.name}</span>
                <span className="mt-2 block text-[1.0625rem] leading-relaxed">{step.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

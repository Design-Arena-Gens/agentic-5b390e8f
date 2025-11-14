"use client";

import { useEffect, useState } from "react";
import { BatteryCanvas } from "@/components/BatteryCanvas";
import { BatteryStatsPanel } from "@/components/BatteryStatsPanel";

const quickSetLevels = [
  { label: "Low", value: 0.2 },
  { label: "Medium", value: 0.5 },
  { label: "High", value: 0.8 },
  { label: "Boost", value: 1 }
];

export default function HomePage() {
  const [level, setLevel] = useState(0.7);
  const [cycling, setCycling] = useState(false);

  useEffect(() => {
    if (!cycling) return undefined;
    let direction = -1;
    let rafId = 0;

    const loop = () => {
      setLevel((prev) => {
        const next = prev + direction * 0.004;
        if (next <= 0.1 || next >= 0.95) {
          direction *= -1;
        }
        return Math.min(Math.max(next, 0.05), 1);
      });
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, [cycling]);

  return (
    <main className="page-shell">
      <section className="experience-card">
        <div className="canvas-wrapper">
          <BatteryCanvas level={level} />
        </div>
        <div className="controls">
          <div className="levels">
            {quickSetLevels.map((preset) => (
              <button
                key={preset.label}
                className={`chip ${Math.abs(level - preset.value) < 0.05 ? "chip--active" : ""}`}
                type="button"
                onClick={() => setLevel(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <label className="slider-label" htmlFor="charge-slider">
            Charge Level
          </label>
          <input
            id="charge-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={level}
            onChange={(event) => setLevel(Number(event.target.value))}
          />
          <div className="toggle">
            <span>Auto cycle</span>
            <button
              className={`toggle-switch ${cycling ? "toggle-switch--on" : ""}`}
              type="button"
              onClick={() => setCycling((prev) => !prev)}
            >
              <span />
            </button>
          </div>
        </div>
      </section>
      <BatteryStatsPanel level={level} />
    </main>
  );
}

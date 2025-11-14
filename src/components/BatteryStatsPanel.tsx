"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

type BatteryStatsPanelProps = {
  level: number;
};

const getHealthStatus = (level: number) => {
  if (level > 0.7) return { label: "Optimal", tone: "#35f5b1" };
  if (level > 0.4) return { label: "Stable", tone: "#f5e235" };
  return { label: "Critical", tone: "#ff4b8a" };
};

export const BatteryStatsPanel = ({ level }: BatteryStatsPanelProps) => {
  const chargePercent = Math.round(level * 100);
  const status = getHealthStatus(level);

  const projectedRuntime = useMemo(() => {
    const hours = 6 * level + 2;
    return {
      value: hours.toFixed(1),
      unit: "hrs"
    };
  }, [level]);

  const temperature = useMemo(() => {
    const celsius = 26 + (1 - level) * 12;
    return `${Math.round(celsius)}°C`;
  }, [level]);

  const cycleHealth = useMemo(() => {
    const base = 94 - (1 - level) * 10;
    return `${Math.max(Math.round(base), 60)}%`;
  }, [level]);

  return (
    <aside className="stats-card">
      <div className="stats-header">
        <div>
          <h2>Energy Intelligence</h2>
          <p>Live telemetrics for high-density lithium cell.</p>
        </div>
        <motion.div
          className="status-pill"
          style={{ borderColor: status.tone, color: status.tone }}
          animate={{ backgroundColor: `${status.tone}15`, borderColor: status.tone }}
        >
          {status.label}
        </motion.div>
      </div>
      <div className="stats-grid">
        <motion.div
          className="stats-card__metric"
          animate={{ backgroundColor: `rgba(91,140,254,${0.12 + level * 0.18})` }}
        >
          <span className="metric-label">Charge</span>
          <span className="metric-value">
            {chargePercent}
            <small>%</small>
          </span>
          <span className="metric-sub">Dynamic load distribution active</span>
        </motion.div>
        <div className="stats-card__metric">
          <span className="metric-label">Projected runtime</span>
          <span className="metric-value">
            {projectedRuntime.value}
            <small>{projectedRuntime.unit}</small>
          </span>
          <span className="metric-sub">Under current 2.4kW demand</span>
        </div>
        <div className="stats-card__metric">
          <span className="metric-label">Temperature</span>
          <span className="metric-value">
            {temperature}
            <small>core</small>
          </span>
          <span className="metric-sub">Liquid cooling loop nominal</span>
        </div>
        <div className="stats-card__metric">
          <span className="metric-label">Cycle health</span>
          <span className="metric-value">
            {cycleHealth}
            <small>SOH</small>
          </span>
          <span className="metric-sub">AI optimized charging regime</span>
        </div>
      </div>
    </aside>
  );
};

"use client";
import { useState } from "react";

export default function Calculator() {
  const [cost, setCost] = useState("300");
  const [rate, setRate] = useState("20");
  const valid = Number(cost) > 0 && Number(cost) <= 1000000 && Number(rate) > 0 && Number(rate) <= 100;
  const amount = (Number(cost) * Number(rate) / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
  return (
    <div className="rounded-[var(--radius-panel)] bg-ink p-7 text-white">
      <div className="grid gap-5 sm:grid-cols-2">
        <label>Ad budget per sale ($)
          <input className="field mt-2 bg-white text-ink" type="number" min="0.01" max="1000000" step="any" value={cost} onChange={e => setCost(e.target.value)} />
        </label>
        <label>Leads that buy (%)
          <input className="field mt-2 bg-white text-ink" type="number" min="0.01" max="100" step="any" value={rate} onChange={e => setRate(e.target.value)} />
        </label>
      </div>
      <p className="mt-6 text-white/80">Target maximum ad spend per lead</p>
      <output aria-live="polite" className="title mt-2 block text-3xl">{valid ? amount : "Enter a budget up to $1M and a rate above 0% through 100%."}</output>
    </div>
  );
}

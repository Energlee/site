"use client";

import { useMemo, useState } from "react";

export default function SolarFeasibilityPage() {
  const [monthlyBill, setMonthlyBill] = useState("160");
  const [roofArea, setRoofArea] = useState("900");
  const [sunHours, setSunHours] = useState("4.5");
  const [rate, setRate] = useState("0.16");

  const results = useMemo(() => {
    const bill = Number(monthlyBill);
    const area = Number(roofArea);
    const hours = Number(sunHours);
    const kwhRate = Number(rate);
    if (!bill || !area || !hours || !kwhRate) return null;

    const systemSizeKw = Math.min(area * 0.01, 18);
    const monthlyUsage = bill / kwhRate;
    const monthlyProduction = systemSizeKw * hours * 30 * 0.75;
    const offset = Math.min(monthlyProduction / monthlyUsage, 1);
    const monthlySavings = bill * offset;
    const systemCost = systemSizeKw * 3000;
    const paybackYears = monthlySavings > 0 ? systemCost / (monthlySavings * 12) : null;

    return {
      systemSizeKw,
      monthlyProduction,
      offset,
      monthlySavings,
      systemCost,
      paybackYears,
    };
  }, [monthlyBill, roofArea, sunHours, rate]);

  return (
    <div className="page-shell">
      <div className="glass-panel dashboard-panel">
        <div className="calculator-grid">
          <div>
            <p className="brand-kicker">Energlee tools</p>
            <h1 className="brand-title">Solar feasibility check</h1>
            <p className="body-text subdued">
              Estimate whether rooftop solar pencils out for your home. Adjust the
              inputs to see a ballpark system size, savings, and payback time.
            </p>
            <div className="calculator-form">
              <label className="field">
                Monthly electricity bill ($)
                <input
                  type="number"
                  min="0"
                  value={monthlyBill}
                  onChange={(event) => setMonthlyBill(event.target.value)}
                />
              </label>
              <label className="field">
                Usable roof area (sq ft)
                <input
                  type="number"
                  min="0"
                  value={roofArea}
                  onChange={(event) => setRoofArea(event.target.value)}
                />
              </label>
              <label className="field">
                Average sun hours per day
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={sunHours}
                  onChange={(event) => setSunHours(event.target.value)}
                />
              </label>
              <label className="field">
                Electricity rate ($/kWh)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={rate}
                  onChange={(event) => setRate(event.target.value)}
                />
              </label>
            </div>
          </div>
          <div className="info-card calculator-results">
            <h2 className="card-title">Estimate</h2>
            {results ? (
              <div className="calculator-metrics">
                <div>
                  <p className="impact-label">System size</p>
                  <p className="impact-value">
                    {results.systemSizeKw.toFixed(1)} kW
                  </p>
                </div>
                <div>
                  <p className="impact-label">Monthly production</p>
                  <p className="impact-value">
                    {results.monthlyProduction.toFixed(0)} kWh
                  </p>
                </div>
                <div>
                  <p className="impact-label">Bill offset</p>
                  <p className="impact-value">
                    {(results.offset * 100).toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="impact-label">Monthly savings</p>
                  <p className="impact-value">
                    ${results.monthlySavings.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="impact-label">Estimated cost</p>
                  <p className="impact-value">
                    ${results.systemCost.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="impact-label">Payback time</p>
                  <p className="impact-value">
                    {results.paybackYears ? results.paybackYears.toFixed(1) : "n/a"} yrs
                  </p>
                </div>
              </div>
            ) : (
              <p className="helper-text">Enter values to see your estimate.</p>
            )}
            <p className="helper-text" style={{ marginTop: "1rem" }}>
              This is a quick estimate. Local installers can provide a detailed assessment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

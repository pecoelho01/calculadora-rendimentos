import assert from "node:assert/strict";
import test from "node:test";

// Kiritimati is UTC+14: late on 31 December UTC it is already 1 January
// locally. The zone is set before loading the module so that a formatter
// created at import time without an explicit UTC zone would show the bug.
process.env.TZ = "Pacific/Kiritimati";
const { formatChartMonth, parseChartPeriod } =
  await import("../../src/lib/chart-period");

test("parseChartPeriod aceita os períodos disponíveis", () => {
  assert.equal(parseChartPeriod("1A"), "1A");
  assert.equal(parseChartPeriod("1D"), "1D");
  assert.equal(parseChartPeriod("Máximo"), "Máximo");
});

test("parseChartPeriod usa Máximo para valores ausentes ou inválidos", () => {
  assert.equal(parseChartPeriod(null), "Máximo");
  assert.equal(parseChartPeriod(undefined), "Máximo");
  assert.equal(parseChartPeriod("inválido"), "Máximo");
  assert.equal(parseChartPeriod("max"), "Máximo");
});

test("formatChartMonth mostra o mês abreviado em pt-PT e o ano em UTC", () => {
  assert.equal(formatChartMonth(Date.UTC(2024, 11, 15)), "dez 2024");
  assert.equal(formatChartMonth(Date.UTC(2025, 2, 1)), "mar 2025");
  const lateDecemberUtc = Date.UTC(2026, 11, 31, 23, 30);
  // Precondition: in the local zone this instant already falls in January.
  assert.equal(new Date(lateDecemberUtc).getMonth(), 0);
  assert.equal(formatChartMonth(lateDecemberUtc), "dez 2026");
  assert.equal(formatChartMonth(Date.UTC(2027, 0, 1)), "jan 2027");
});

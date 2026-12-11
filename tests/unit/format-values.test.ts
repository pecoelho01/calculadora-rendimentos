import assert from "node:assert/strict";
import test from "node:test";
import {
  formatMoney,
  formatPercent,
  formatQuantity,
  formatSignedMoney,
  formatSignedPercent,
} from "../../src/app/(workspace)/carteira/[id]/_components/format-values";

// pt-PT separates thousands and the currency symbol with a no-break space.
const nbsp = " ";

test("formatMoney agrupa milhares a partir de quatro dígitos", () => {
  assert.equal(formatMoney(7775, "EUR"), `7${nbsp}775,00${nbsp}€`);
  assert.equal(formatMoney(10685.37, "USD"), `10${nbsp}685,37${nbsp}US$`);
  assert.equal(formatMoney(775, "EUR"), `775,00${nbsp}€`);
});

test("formatMoney distingue valor zero de valor desconhecido", () => {
  assert.equal(formatMoney(0, "EUR"), `0,00${nbsp}€`);
  assert.equal(formatMoney(null, "EUR"), "—");
});

test("formatSignedMoney mostra + nos ganhos, - nas perdas e nada no zero", () => {
  assert.equal(formatSignedMoney(1234.5, "EUR"), `+1${nbsp}234,50${nbsp}€`);
  assert.equal(formatSignedMoney(-1234.5, "EUR"), `-1${nbsp}234,50${nbsp}€`);
  assert.equal(formatSignedMoney(0, "EUR"), `0,00${nbsp}€`);
  assert.equal(formatSignedMoney(null, "EUR"), "—");
});

test("formatQuantity mantém até oito casas decimais e agrupa milhares", () => {
  assert.equal(formatQuantity(1234), `1${nbsp}234`);
  assert.equal(formatQuantity(0.12345678), "0,12345678");
  assert.equal(formatQuantity(0.123456789), "0,12345679");
});

test("formatSignedPercent: sinal explícito, sem sinal no zero, nulo desconhecido", () => {
  assert.equal(formatSignedPercent(12.345), "+12,35%");
  assert.equal(formatSignedPercent(-3), "-3%");
  assert.equal(formatSignedPercent(0), "0%");
  assert.equal(formatSignedPercent(null), "—");
});

test("formatPercent usa + também no zero e agrupa milhares", () => {
  assert.equal(formatPercent(0), "+0%");
  assert.equal(formatPercent(-5.5), "-5,5%");
  assert.equal(formatPercent(1500), `+1${nbsp}500%`);
  assert.equal(formatPercent(null), "—");
});

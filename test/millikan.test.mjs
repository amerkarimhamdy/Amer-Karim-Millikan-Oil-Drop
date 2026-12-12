import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import m from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('a drop that falls 2 mm in 18.6 s is about one micrometre across', () => {
  const r = m.radiusFromFall(2, 18.6);
  assert.ok(Math.abs(r.velocity - 1.07527e-4) < 1e-9);
  assert.ok(Math.abs(r.radiusUm - 1.0007) < 0.01);
});

test('the mass and the weight of a one micrometre drop come from its volume', () => {
  const c = m.charge(1e-6, 200, 5);
  assert.ok(Math.abs(c.massKg - 3.7649e-15) < 1e-18);
  assert.ok(Math.abs(c.weightN - 3.6934e-14) < 1e-17);
});

test('200 volts across 5 mm holds that drop with a charge of 5.76 electrons', () => {
  const c = m.charge(1e-6, 200, 5);
  assert.ok(Math.abs(c.fieldVm - 40000) < 1e-9);
  assert.ok(Math.abs(c.chargeC - 9.2334e-19) < 1e-22);
  assert.ok(Math.abs(c.elementaryUnits - 5.763) < 0.001);
  assert.equal(c.nearestUnits, 6);
  assert.ok(Math.abs(c.distanceFromWhole - 0.237) < 0.001);
});

test('the voltage that balances exactly six charges is 192.1 volts', () => {
  const b = m.balanceVoltage(1e-6, 6, 5);
  assert.ok(Math.abs(b.voltageV - 192.1007) < 0.01);
  const back = m.charge(1e-6, b.voltageV, 5);
  assert.ok(Math.abs(back.elementaryUnits - 6) < 1e-9);
});

test('a drop twice the radius carries eight times the charge at the same field', () => {
  const small = m.charge(1e-6, 200, 5);
  const big = m.charge(2e-6, 200, 5);
  assert.ok(Math.abs(big.chargeC / small.chargeC - 8) < 1e-9);
  assert.ok(Math.abs(big.massKg / small.massKg - 8) < 1e-9);
});

test('the sample table gives four drops with whole numbers of charges', () => {
  const rows = m.sampleDrops();
  assert.equal(rows.length, 4);
  rows.forEach((row) => {
    assert.ok(row.nearestUnits >= 1);
    assert.ok(row.balanceV > 0);
  });
  assert.equal(rows[2].nearestUnits, 6);
});

test('the tool refuses what cannot be measured', () => {
  assert.throws(() => m.radiusFromFall(0, 18.6), /المسافة لازم يكون أكبر من صفر/);
  assert.throws(() => m.radiusFromFall(2, 0), /الزمن لازم يكون أكبر من صفر/);
  assert.throws(() => m.radiusFromFall(2, 18.6, { oilDensity: 1 }), /أكبر من كثافة الهواء/);
  assert.throws(() => m.charge(0, 200, 5), /نصف القطر لازم يكون أكبر من صفر/);
  assert.throws(() => m.charge(1e-6, 0, 5), /فولت اللوحين لازم يكون أكبر من صفر/);
  assert.throws(() => m.charge(1e-6, 200, 0), /المسافة بين اللوحين لازم يكون أكبر من صفر/);
  assert.throws(() => m.charge('abc', 200, 5), /لازم يكون رقم/);
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.MillikanDrop.charge, 'function');
  assert.ok(Math.abs(sandbox.globalThis.MillikanDrop.charge(1e-6, 200, 5).elementaryUnits - 5.763) < 0.001);
});

test('the page loads the same library the tests run and holds no second copy of the constants', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /MillikanDrop\.radiusFromFall/);
  assert.match(page, /MillikanDrop\.charge/);
  assert.doesNotMatch(page, /1\.602176634e-19/);
});

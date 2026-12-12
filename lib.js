/* Amer Karim - Millikan Oil Drop
 * The radius of an oil drop from its terminal velocity, the charge on it from
 * the voltage that holds it still, and how close that charge comes to a whole
 * number of elementary charges. Arabic messages, no DOM.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.MillikanDrop = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var E = 1.602176634e-19;
  var G = 9.81;
  var ETA = 1.825e-5;      // viscosity of air at 20 C, Pa s
  var OIL = 900;           // density of the oil, kg/m^3
  var AIR = 1.2;           // density of air, kg/m^3

  function num(value, name) {
    var n = typeof value === 'string' ? Number(value) : value;
    if (typeof n !== 'number' || !isFinite(n)) {
      throw new TypeError(name + ' لازم يكون رقم');
    }
    return n;
  }

  function positive(value, name) {
    var n = num(value, name);
    if (n <= 0) {
      throw new Error(name + ' لازم يكون أكبر من صفر');
    }
    return n;
  }

  function radiusFromFall(distanceMm, timeS, options) {
    var d = positive(distanceMm, 'المسافة') / 1000;
    var t = positive(timeS, 'الزمن');
    var opts = options || {};
    var eta = opts.viscosity === undefined ? ETA : positive(opts.viscosity, 'لزوجة الهواء');
    var oil = opts.oilDensity === undefined ? OIL : positive(opts.oilDensity, 'كثافة الزيت');
    var air = opts.airDensity === undefined ? AIR : positive(opts.airDensity, 'كثافة الهواء');
    if (oil <= air) {
      throw new Error('كثافة الزيت لازم تكون أكبر من كثافة الهواء');
    }
    var v = d / t;
    var r = Math.sqrt(9 * eta * v / (2 * (oil - air) * G));
    return {
      velocity: v,
      radiusM: r,
      radiusUm: r * 1e6,
      volumeM3: (4 / 3) * Math.PI * Math.pow(r, 3)
    };
  }

  function charge(radiusM, voltageV, gapMm, options) {
    var r = positive(radiusM, 'نصف القطر');
    var v = positive(voltageV, 'فولت اللوحين');
    var gap = positive(gapMm, 'المسافة بين اللوحين') / 1000;
    var opts = options || {};
    var oil = opts.oilDensity === undefined ? OIL : positive(opts.oilDensity, 'كثافة الزيت');
    var air = opts.airDensity === undefined ? AIR : positive(opts.airDensity, 'كثافة الهواء');
    var mass = (4 / 3) * Math.PI * Math.pow(r, 3) * (oil - air);
    var weight = mass * G;
    var field = v / gap;
    var q = weight / field;
    var units = q / E;
    return {
      massKg: mass,
      weightN: weight,
      fieldVm: field,
      chargeC: q,
      elementaryUnits: units,
      nearestUnits: Math.round(units),
      distanceFromWhole: Math.abs(units - Math.round(units))
    };
  }

  function balanceVoltage(radiusM, units, gapMm, options) {
    var r = positive(radiusM, 'نصف القطر');
    var n = positive(units, 'عدد الشحنات');
    var gap = positive(gapMm, 'المسافة بين اللوحين') / 1000;
    var opts = options || {};
    var oil = opts.oilDensity === undefined ? OIL : positive(opts.oilDensity, 'كثافة الزيت');
    var air = opts.airDensity === undefined ? AIR : positive(opts.airDensity, 'كثافة الهواء');
    var mass = (4 / 3) * Math.PI * Math.pow(r, 3) * (oil - air);
    var q = n * E;
    return {
      massKg: mass,
      chargeC: q,
      voltageV: mass * G * gap / q,
      fieldVm: mass * G / q
    };
  }

  function sampleDrops() {
    return [0.6, 0.8, 1.0, 1.2].map(function (um) {
      var r = um * 1e-6;
      var row = charge(r, 200, 5);
      return {
        radiusUm: um,
        units: row.elementaryUnits,
        nearestUnits: row.nearestUnits,
        chargeC: row.chargeC,
        balanceV: balanceVoltage(r, row.nearestUnits || 1, 5).voltageV
      };
    });
  }

  return {
    constants: { elementaryCharge: E, gravity: G, airViscosity: ETA, oilDensity: OIL, airDensity: AIR },
    radiusFromFall: radiusFromFall,
    charge: charge,
    balanceVoltage: balanceVoltage,
    sampleDrops: sampleDrops
  };
});

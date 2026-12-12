# Amer Karim — Millikan Oil Drop

The oil drop experiment as a working page: the radius of a drop from the way it falls, the charge on it from the voltage that holds it still, and how close that charge comes to a whole number of elementary charges.

**Live page:** https://amerkarimhamdy.github.io/Amer-Karim-Millikan-Oil-Drop/

## What it does

- **Fall to radius.** The distance a drop falls and the time it takes give its terminal velocity and, through Stokes' law, its radius in micrometres and its volume.
- **Balance to charge.** The radius, the voltage across the plates and the plate gap give the electric field, the charge on the drop, that charge in units of the elementary charge, the nearest whole number, and the voltage that would balance that whole number exactly.
- **Four drops side by side**, each with its charge and its whole number of electrons, which is the result the experiment is famous for.

Every number comes from `lib.js`, the same file the test suite runs. The page and its messages are in Arabic.

## The physics

    v = d / t
    r = √(9 η v / 2 (ρ − ρ₀) g)
    q E = m g,  E = V / d

with the viscosity of air η = 1.825 × 10⁻⁵ Pa s, oil at 900 kg m⁻³ and air at 1.2 kg m⁻³. A drop of one micrometre radius has a mass of 3.765 × 10⁻¹⁵ kg and a weight of 3.693 × 10⁻¹⁴ N, so 200 V across 5 mm holds it with 9.233 × 10⁻¹⁹ C, which is 5.763 electrons, and the nearest whole number, six, would balance at 192.1 V. The leftover 0.237 is the measurement error of a real drop, and the whole point of the experiment is that every drop lands near a whole number.

## Worked cases

- 2 mm in 18.6 s: 1.075 × 10⁻⁴ m/s, radius 1.0007 µm.
- 1 µm at 200 V and 5 mm: 5.763 e, nearest 6, balance at 192.10 V.
- A drop twice the radius carries eight times the charge at the same field.

## What it does not do

No Cunningham slip correction, no rise-and-fall timing, no charge sign, and no Brownian motion. The viscosity is the value for air at 20 °C.

## Why the numbers can be trusted

The suite in `test/millikan.test.mjs` covers nine cases: the radius from a fall, the mass and the weight, the charge and its 5.763 electrons with the nearest whole number, the exact balancing voltage and the round trip back to six, the eight times charge at twice the radius, the four drop table, every refusal (a zero distance, time, radius, voltage or gap, an oil density below the air's, a word), the library in a bare context with no `module` object, and that the page loads the same library with no second copy of the elementary charge.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/millikan.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.

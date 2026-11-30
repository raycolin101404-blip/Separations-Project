# Desalination Plant Simulation — Single-pass Seawater RO, 1,000 m³/day

Interactive, publicly accessible simulation demo for the Separations Project.
The simulator runs entirely client-side — no backend or server.

## Live site

Publish with GitHub Pages: **Settings → Pages → Deploy from a branch → `main`, root (`/`)**.

Then the site is at `https://raycolin101404-blip.github.io/Separations-Project/`

## What is in this repository

- `index.html` — Home: problem statement, base case, given data and cost data,
  plus a solved-in-brief summary.
- `results.html` — **the solved problem**: Task 1 base-case table, Task 2
  parametric tables with explanations, Task 3 cost build-up, Task 4
  optimisation, and a deliverables map.
- `simulator.html` — interactive simulator, three plots regenerated from the
  model, and the cost build-up.
- `model.html` — model equations, assumptions and solution procedure.
- `tasks.html` — Tasks 1–5, each with its solved answer, deliverables and how
  the work will be judged.
- `validation.html` — validation panel for the three test cases.
- `model.js` — the shared RO model (`solve()`, `lcow()`, chart drawing),
  used by the simulator and validation pages.
- `style.css` — shared layout, including the left-hand sidebar navigation.
- `.nojekyll` — tells GitHub Pages to serve the site as-is.

Every page has the same left-hand sidebar. Each tab is a link to a separate
page: Home, Results, Simulator, Model, Tasks, Validation.

## Results in brief

- Base case: Cp 196 mg/L, Jw 19.0 L/m²/h, SEC 5.21 / 2.34 kWh/m³, area
  required 2,198 m² — not feasible at 60 bar; 61.2 bar closes the gap.
- Levelised cost: $1.194/m³ with energy recovery; capital is the main
  driver (42.4%); the pressure exchanger saves $95,564/yr.
- Optimum: Pf 50 bar, R ≈ 47.5%, SEC 1.91 kWh/m³, Cp ≈ 500 mg/L (active
  constraint), area required 5,199 m² — not feasible on this train.

## Model

Solution-diffusion model, as in the problem sheet (`index.html`, Model section):

- Overall and salt balances: `Qf = Qp + Qc`, `Qf·Cf = Qp·Cp + Qc·Cc`, `R = Qp/Qf`
- Osmotic pressure (bar): `π = 0.78 × C`, C in g/L; `Cm = (Cf + Cc)/2`
- Temperature correction: `A_T = A25 × 1.03^(T−25)`, `B_T = B25 × 1.07^(T−25)`
- Net driving pressure: `NDP = Pf − Pp − ΔP/2 − (π_avg − π_p)`
- Water and salt flux: `Jw = A_T × NDP`, `Js = B_T × (Cm − Cp)`, `Cp = Js/Jw`
- SEC no ERD: `Pf·Qf / (36 × η_pump × Qp)`; with pressure exchanger:
  `[Pf·Qf − η_ERD·Pc·Qc] / (36 × η_pump × Qp)`, `Pc = Pf − ΔP`

Base case: Cf = 35,000 mg/L, T = 25 °C, R = 40%, Pf = 60 bar, Qp = 1,000 m³/day,
56 elements / 2,083 m² installed, A25 = 0.85 L/m²/h/bar, B25 = 0.08 L/m²/h,
ΔP = 2 bar, Pp = 0.5 bar, η_pump = 80%, η_ERD = 95%.

Cp is solved iteratively until it changes by less than 0.1 mg/L.

Assumptions: steady state; TDS as NaCl-equivalent; no concentration
polarisation and no mass-transfer limitation beyond A and B; no fouling in the
base case; constant ΔP and efficiencies.

## Validation

Open the site and check the Validation panel. It runs the same `solve()`
function used by the live outputs against three cases from the problem sheet:

| Case | Feed | Conditions |
|---|---|---|
| A — Base | 35,000 mg/L, 25 °C | R 40%, Pf 60 bar |
| B — Warm seawater | 35,000 mg/L, 30 °C | R 40%, Pf 60 bar |
| C — Brackish feed | 5,000 mg/L, 25 °C | R 75%, Pf 15 bar |

Expected (within ±10% for concentrations and fluxes): A — Cp ≈ 196 mg/L,
Jw ≈ 19.0 L/m²/h, SEC 5.21 / 2.34 kWh/m³, area required ≈ 2,198 m²;
B — Cp ≈ 236 mg/L, Jw ≈ 22.0 L/m²/h; C — Cp ≈ 262 mg/L, Jw ≈ 3.6 L/m²/h,
area required ≈ 11,510 m² (installed area delivers only ≈ 180 m³/day).

The panel shows PASS/FAIL per quantity. Do not publish with a FAIL.

## Run locally

Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

## WebAssembly note

The problem sheet recommends a standalone WebAssembly build hosted on
GitHub Pages. This repository ships the same algebraic model as plain
JavaScript in `index.html` so the demo works on GitHub Pages with no build
step. A Rust/C++ WASM build would compile these same equations into a
`.wasm` module and call it from this page; it is an optional next step,
not required for the demo to run.

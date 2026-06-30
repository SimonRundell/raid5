# RAID 5 Parity Trainer

**Version 0.0.1**

An interactive browser-based learning tool that teaches students how RAID 5 uses XOR to calculate parity and recover data from a failed drive. Students work through a guided sequence of stages: reading the concept, practising on single bits, building a full parity byte, and finally rebuilding a failed drive from the survivors.

---

## What it teaches

RAID 5 protects data by XOR-ing the contents of each data drive together, column by column, and writing the result to a dedicated parity drive. When any one drive fails, XOR-ing the remaining drives recovers the missing data exactly. This application makes that process tangible by having students calculate parity values themselves, with immediate feedback at each step.

---

## Stages

| Stage | What the student does |
|---|---|
| **Learn** | Reads an explanation of XOR and how RAID 5 uses it, with a worked example and truth table |
| **Bit drill** | Given three random single bits (D1, D2, D3), calculates the correct parity bit; repeats for 8 rounds |
| **Byte drill** | Works through three random 8-bit bytes column by column, building the full parity byte; completes 2 bytes |
| **Rebuild challenge** | One drive is marked as failed (chosen at random from D1, D2, D3 or P); the student rebuilds it column by column from the three survivors; completes 2 rebuilds |

Stages unlock in order. Progress is stored in `localStorage` so a session can be resumed after a page reload. A reset button is presented on the completion screen.

A slide-in **XOR quick reference** drawer is available at all times via the "XOR table" button in the top-right corner.

---

## Project structure

```
raid5/
+-- public/
|   +-- favicon.png
+-- src/
|   +-- components/
|   |   +-- BitDrill.jsx          # Stage 1: single-bit parity drill
|   |   +-- ByteDrill.jsx         # Stage 2: full 8-bit parity drill
|   |   +-- DriveRack.jsx         # Visual drive rack sidebar
|   |   +-- LearnStage.jsx        # Stage 0: concept explanation
|   |   +-- RebuildDrill.jsx      # Stage 3: failed-drive rebuild
|   |   +-- XorReferenceDrawer.jsx  # Slide-in XOR truth table
|   +-- utils/
|   |   +-- xor.js               # Pure XOR and random-data helpers
|   +-- App.jsx                  # Root component, stage routing, progress state
|   +-- CMFloatAd.jsx            # Floating promotional element
|   +-- index.css                # Single global stylesheet
|   +-- main.jsx                 # React entry point
+-- index.html
+-- vite.config.js
+-- package.json
```

---

## Tech stack

| Tool | Version | Purpose |
|---|---|---|
| React | 19 | UI components and state |
| Vite | 8 | Dev server and bundler |
| OxLint | 1.x | JavaScript linting |
| JavaScript (ES modules) | -- | No TypeScript |

There is no routing library. Stage navigation is managed with a simple index in component state. There is no backend and no external data source; everything runs in the browser.

---

## Getting started

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Install dependencies

```
npm install
```

### Run the development server

```
npm run dev
```

Vite starts on `http://localhost:5173` by default. The app hot-reloads on save.

### Build for production

```
npm run build
```

Output goes to `dist/`. Serve it with any static file host.

### Preview the production build locally

```
npm run preview
```

### Lint

```
npm run lint
```

---

## CSS conventions

All styles live in `src/index.css`. There are no CSS modules, no inline styles, and no component-level style files. Design tokens are defined as CSS custom properties on `:root` at the top of the file.

---

## Utility functions (`src/utils/xor.js`)

These are kept framework-free so they can be unit tested independently of React.

| Function | Description |
|---|---|
| `xorBit(a, b)` | XOR two single bits (0 or 1) |
| `xorBits(bits)` | Cumulative XOR of an array of bits |
| `xorBinaryStrings(a, b)` | XOR two equal-length binary strings |
| `xorAllBinaryStrings(strings)` | XOR an array of binary strings |
| `randomBit()` | Returns a random 0 or 1 |
| `randomByte(length)` | Returns a random binary string of the given length |
| `binaryToHex(binary)` | Converts a binary string to uppercase hex |

---

## License

Copyright (c) 2026 Simon Rundell.

This work is licensed under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.

You are free to share and adapt this material for non-commercial purposes, provided you give appropriate credit, indicate if changes were made, and distribute any derivative works under the same licence.

Full licence text: https://creativecommons.org/licenses/by-nc-sa/4.0/

# Implementation Plan: Sorting & Pathfinding Algorithm Playground

> **Instructions for Implementing Agent**: Follow this specification strictly phase-by-phase. Do **not** skip verification commands between phases, do **not** alter the core TypeScript interfaces in Phase 1, and adhere to every guardrail in the **Critical Anti-Patterns** section.

---

## 1. Product Overview & Portfolio Positioning

Build a polished, high-frame-rate, `<canvas>`-powered **Algorithm Playground** supporting two interactive modes:

1. **Pathfinding Lab** (`A*`, `Dijkstra`, `BFS`) on a 2D weighted grid (`23 × 47`) with click-and-drag wall/terrain painting (`cost = 5` mud/terrain cells so `Dijkstra` and `A*` visibly route around high-cost terrain while `BFS` charges straight through), draggable Start/Goal nodes, live instant-recompute when dragging nodes post-run, and maze/terrain presets (*Recursive Division Maze*, *Random Walls*, *Weighted Frontier*).
2. **Sorting Lab** (`QuickSort`, `MergeSort`) on a dynamic array (`16`–`128` elements) with presets (*Random*, *Nearly Sorted*, *Reversed*, *Few Unique*), live pivot/subarray range indicators, and real-time comparison/write telemetry.
3. **Unified Step & Speed Transport Engine**: Play/Pause, Single-Step Backward, Single-Step Forward, Jump to Start/End, interactive **Timeline Scrubber**, speed presets (`0.25x`, `1x`, `4x`, `Max`), and a continuous logarithmic speed control (`1` to `1,200` steps/sec) powered by a `requestAnimationFrame` delta-time accumulator.

### Why This Tech Stack (Resume & Engineering Signal)
- **TypeScript (`strict: true`) + React 19 + Vite**: Industry-standard frontend stack with strict discriminated-union domain modeling.
- **Decoupled HTML5 `<canvas>` Rendering Engine**: HiDPI (`devicePixelRatio`) crisp 60fps canvas rendering completely decoupled from React re-renders.
- **Deterministic Record-and-Replay Architecture**: Pure, synchronous algorithm trace generators + deterministic frame reconstruction enable bug-free backward stepping, instant timeline scrubbing, zero async cancellation race conditions, and straightforward unit testing.
- **Vitest Unit Test Suite**: Automated tests verifying optimality, weighted shortest paths, sorting correctness, and edge cases.
- **Vanilla CSS Design System**: Custom CSS tokens inspired by precision developer tools (*Linear*, *Observable*)—no Tailwind config churn or runtime UI library bloat.

---

## 2. System Architecture

```mermaid
flowchart LR
  subgraph Pure["1. Pure Domain Layer (Zero DOM or React)"]
    Alg["Algorithms (A*, Dijkstra, BFS, QuickSort, MergeSort)"]
    Presets["Presets and Mazes (Recursive Division, Array Generators)"]
    Trace["Immutable Step Trace (PathStep[] or SortStep[])"]
    Frame["Frame Reconstructor (buildPathFrame, buildSortFrame)"]
    Alg --> Trace
    Presets --> Alg
    Trace --> Frame
  end

  subgraph Engine["2. Playback and Canvas Layer (60fps rAF)"]
    Player["PlaybackController (rAF + dt accumulator)"]
    Renderer["HiDPI Canvas Renderers (Grid and Bar Chart)"]
    Player --> Frame
    Frame --> Renderer
  end

  subgraph UI["3. React Control Shell"]
    Toolbar["Mode Switcher, Algorithm Picker, Presets and Brushes"]
    Transport["Transport Bar, Speed Controls and Timeline Scrubber"]
    Stats["Live Telemetry and Complexity Readout"]
    Toolbar --> Player
    Transport --> Player
    Player -. "Snapshot Listener" .-> Stats
  end
```

> [!IMPORTANT]
> **Critical Architectural Rule**: Algorithms MUST NEVER call `setTimeout`, `requestAnimationFrame`, or React `setState`. Every algorithm is a pure synchronous function `(input) => TraceResult`. Playback is purely advancing or rewinding an integer `stepIndex` (`0 <= stepIndex <= steps.length`) inside `PlaybackController`.

---

## 3. Critical Anti-Patterns (DO NOT DO THIS)

1. **NO `async/await sleep()` inside algorithms**: Causes unrecoverable race conditions on Reset, Mode Switch, and Step Backward. Always precompute `steps[]` synchronously.
2. **NO `setInterval` for playback**: Browser timer clamping caps `setInterval` at ~250 steps/sec. Use `requestAnimationFrame` with a floating-point `stepAccumulator += deltaSeconds * stepsPerSecond` so slow speeds (`1 step/sec`) advance once per second and fast speeds (`1,000 steps/sec`) advance ~16 steps per 60fps frame.
3. **NO cumulative `ctx.scale(dpr, dpr)` on resize**: Calling `ctx.scale` repeatedly multiplies scaling exponentially. Always call `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` when resizing the canvas.
4. **NO storing `start` or `goal` inside `CellType`**: Keep `cells[r][c]` strictly `'empty' | 'wall' | 'weight'`, and store `start: GridPos` and `goal: GridPos` separately on `GridBoard`. This makes having zero or duplicate Start/Goal nodes impossible.
5. **NO stale sorting highlights**: Never mutate bar highlight colors persistently across steps except `'sorted'`. Compute `'comparing'`, `'swapping'`, and `'pivot'` highlights strictly from the single active step `steps[stepCount - 1]`.
6. **NO cliché purple/neon cyberpunk styling**: Do not use purple/violet gradients, glowing neon borders, or grid-mesh page backgrounds. Stick strictly to the neutral slate + semantic palette defined in Phase 5.

---

## 4. Target Directory Structure

```text
Sorting_And_Pathfinding_Visualizer/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── PLAN.md
├── README.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types/
    │   └── visualizer.ts           # Single source of truth for all interfaces
    ├── algorithms/
    │   ├── structures/
    │   │   └── MinHeap.ts          # Generic binary min-heap with tie-breaking
    │   ├── pathfinding/
    │   │   ├── bfs.ts              # Breadth-First Search (unweighted hops)
    │   │   ├── dijkstra.ts         # Dijkstra (weighted shortest path)
    │   │   ├── astar.ts            # A* Search (Manhattan heuristic + weights)
    │   │   └── index.ts            # Unified runner + metadata (O-notation, description)
    │   ├── sorting/
    │   │   ├── quickSort.ts        # Lomuto QuickSort with range & pivot tracking
    │   │   ├── mergeSort.ts        # Top-down auxiliary-buffer MergeSort
    │   │   └── index.ts            # Unified runner + metadata
    │   └── __tests__/
    │       ├── pathfinding.test.ts # Vitest suite for BFS, Dijkstra, A*, MinHeap
    │       └── sorting.test.ts     # Vitest suite for QuickSort, MergeSort
    ├── presets/
    │   ├── gridPresets.ts          # Recursive Division maze, Random Walls, Weighted Scatter
    │   └── arrayPresets.ts         # Random, Nearly Sorted, Reversed, Few Unique
    ├── engine/
    │   ├── frameBuilder.ts         # Deterministic frame state at any stepIndex
    │   └── PlaybackController.ts   # rAF loop, speed accumulator, transport controls
    ├── canvas/
    │   ├── dpiCanvas.ts            # DPR-aware resize helper
    │   ├── drawPathGrid.ts         # 2D grid, terrain pattern, directional path line
    │   └── drawSortBars.ts         # Bar chart, active subarray bracket, color coding
    ├── components/
    │   ├── TopNav.tsx              # Mode tabs, algorithm selector, preset triggers
    │   ├── PathCanvasView.tsx      # Canvas wrapper + pointer drag/paint interactions
    │   ├── SortCanvasView.tsx      # Canvas wrapper + array size control
    │   ├── TransportBar.tsx        # Play/Pause, Step -/+, Scrubber, Speed controls
    │   └── TelemetryStrip.tsx      # Tabular metrics, legend, complexity readout
    └── styles/
        ├── tokens.css              # Palette, typography, spacing variables
        └── app.css                 # Layout, buttons, sliders, responsive rules
```

---

## 5. Step-by-Step Implementation Phases

### Phase 1: Project Scaffolding & Core Type Contracts

#### 1.1 Initialize Project & Dependencies
Create `package.json`, `tsconfig.json`, `vite.config.ts`, and `index.html` directly (avoid interactive CLI prompts).

**`package.json` dependencies**:
- `dependencies`: `react` (`^19.0.0`), `react-dom` (`^19.0.0`)
- `devDependencies`: `typescript` (`~5.7.0`), `vite` (`^6.0.0`), `@vitejs/plugin-react` (`^4.3.4`), `@types/react` (`^19.0.0`), `@types/react-dom` (`^19.0.0`), `vitest` (`^3.0.0`)
- `scripts`:
  - `"dev": "vite"`
  - `"build": "tsc -b && vite build"`
  - `"preview": "vite preview"`
  - `"test": "vitest run"`
  - `"typecheck": "tsc --noEmit"`

Load Google Fonts in `index.html`: `Inter:wght@400;500;600;700` and `JetBrains+Mono:wght@400;500;600`. Give interactive controls unique semantic `id` attributes.

#### 1.2 Define `src/types/visualizer.ts`
Implement these exact contracts so all modules interoperate cleanly:

```ts
export type PlaygroundMode = 'pathfinding' | 'sorting';
export type PathAlgorithmId = 'astar' | 'dijkstra' | 'bfs';
export type SortAlgorithmId = 'quicksort' | 'mergesort';

export type CellType = 'empty' | 'wall' | 'weight';
export type BrushTool = 'wall' | 'weight' | 'erase';

export const GRID_ROWS = 23; // Odd for Recursive Division maze symmetry
export const GRID_COLS = 47; // Odd for Recursive Division maze symmetry
export const EMPTY_COST = 1;
export const WEIGHT_COST = 5;

export interface GridPos {
  row: number;
  col: number;
}

export interface GridBoard {
  rows: number;
  cols: number;
  cells: CellType[][];
  start: GridPos;
  goal: GridPos;
}

export type PathStep =
  | { type: 'enqueue'; pos: GridPos; g: number; f: number }
  | { type: 'visit'; pos: GridPos; g: number }
  | { type: 'path'; pos: GridPos; costSoFar: number };

export interface PathTraceResult {
  steps: PathStep[];
  found: boolean;
  visitedCount: number;
  pathLength: number; // Number of edges in final path (0 if not found)
  totalCost: number;  // Sum of edge traversal costs (0 if not found)
}

export const enum CellVisualState {
  Unvisited = 0,
  Frontier = 1,
  Visited = 2,
  Path = 3,
}

export interface PathFrame {
  visualStates: Uint8Array; // Length = rows * cols; indexed by row * cols + col
  pathNodes: GridPos[];     // Ordered path coordinates revealed up to current step
  activePos: GridPos | null;
  visitedSoFar: number;
  frontierCount: number;
  pathLengthSoFar: number;
  costSoFar: number;
}

export type SortStep =
  | { type: 'compare'; indices: [number, number]; pivotIndex?: number; range?: [number, number] }
  | { type: 'swap'; indices: [number, number]; pivotIndex?: number; range?: [number, number] }
  | { type: 'overwrite'; index: number; value: number; compareIndices?: [number, number]; range?: [number, number] }
  | { type: 'markSorted'; indices: number[] };

export interface SortTraceResult {
  steps: SortStep[];
  comparisons: number;
  writes: number;
}

export const enum BarVisualState {
  Default = 0,
  Comparing = 1,
  Mutating = 2,
  Pivot = 3,
  Sorted = 4,
}

export interface SortFrame {
  values: number[];
  barStates: Uint8Array;
  activeRange: [number, number] | null;
  comparisonsSoFar: number;
  writesSoFar: number;
}

export interface AlgorithmMeta {
  id: PathAlgorithmId | SortAlgorithmId;
  name: string;
  timeComplexity: string;
  spaceComplexity: string;
  weighted: boolean;
  optimal: boolean;
  summary: string;
}
```

**Phase 1 Gate**: Run `npm install && npm run typecheck`. Must exit `0`.

---

### Phase 2: Pure Data Structures, Algorithms, Presets & Unit Tests

#### 2.1 Binary Min-Heap (`src/algorithms/structures/MinHeap.ts`)
- Implement generic `MinHeap<T>` taking `(a: T, b: T) => number` comparator.
- Methods: `push(item: T): void`, `pop(): T | undefined`, `size` getter (`number`).

#### 2.2 Pathfinding Algorithms (`src/algorithms/pathfinding/`)
Shared neighbor helper:
- 4-directional cardinal neighbors in exact order: `Up (-1, 0)`, `Right (0, +1)`, `Down (+1, 0)`, `Left (0, -1)`.
- Skip out-of-bounds or `cells[r][c] === 'wall'`.
- Edge cost into `(nr, nc)`: `board.cells[nr][nc] === 'weight' ? WEIGHT_COST : EMPTY_COST` (`start` and `goal` always cost `EMPTY_COST`).
- Reconstruct shortest path by walking `parent: Int32Array` (initialized to `-1`) backward from `goalIdx` to `startIdx`, reversing so path emits from `start` to `goal` with cumulative `costSoFar` (`0` at `start`, adding each entered cell's traversal cost).

Algorithm specifics:
1. **`bfs.ts` (Breadth-First Search)**:
   - Uses a FIFO queue (use array + head pointer `let head = 0` for $O(1)$ dequeue, NOT `Array.shift()`).
   - Explores unweighted shortest hop count (treats `weight` cells as passable in 1 hop during search), **but** when reconstructing the final path, compute true `costSoFar` using actual cell terrain weights! This lets users visually compare BFS's fewer-hop high-cost path through terrain against Dijkstra/A*'s lower-cost detour.
   - Emit `enqueue` when marking discovered (except optionally `start`), `visit` when popping from queue, and stop immediately once `goal` is visited.
2. **`dijkstra.ts` (Dijkstra's Algorithm)**:
   - Uses `MinHeap<{ idx: number; g: number; order: number }>` ordered by `a.g - b.g || a.order - b.order`.
   - Maintain `dist = new Float64Array(rows * cols).fill(Infinity)` and `closed = new Uint8Array(rows * cols)`.
   - Lazy deletion guard: when popping `curr`, if `closed[curr.idx] === 1`, `continue`. Mark `closed[curr.idx] = 1` and emit `{ type: 'visit', pos, g: curr.g }`.
   - If `curr.idx === goalIdx`, break and emit `path` steps.
   - When relaxing neighbor `nextIdx`: if `!closed[nextIdx]` and `newG < dist[nextIdx]`, update `dist[nextIdx] = newG`, `parent[nextIdx] = curr.idx`, push to heap, and emit `{ type: 'enqueue', pos: nextPos, g: newG, f: newG }`.
3. **`astar.ts` (A* Search)**:
   - Heuristic: Manhattan distance $h(n) = (|r - r_{\text{goal}}| + |c - c_{\text{goal}}|) \times 1$. Because minimum edge cost is `1`, Manhattan distance is both admissible and consistent.
   - Uses `MinHeap<{ idx: number; g: number; f: number; h: number; order: number }>` with comparator:
     `a.f - b.f || a.h - b.h || a.order - b.order` (breaking $f$-ties by smaller $h$ produces clean, goal-directed search cones!).
   - Same `closed` array lazy-deletion guard as Dijkstra so no cell is ever visited twice.

#### 2.3 Sorting Algorithms (`src/algorithms/sorting/`)
Clone the input array (`const arr = input.slice()`) before sorting so inputs are never mutated.
1. **`quickSort.ts` (Lomuto QuickSort)**:
   - Base case: if `low > high` return; if `low === high`, emit `{ type: 'markSorted', indices: [low] }` and return.
   - Choose `pivotValue = arr[high]`, `pivotIndex = high`, `i = low`.
   - For `j = low` to `high - 1`:
     - Emit `{ type: 'compare', indices: [j, pivotIndex], pivotIndex, range: [low, high] }`.
     - If `arr[j] <= pivotValue`:
       - If `i !== j`, swap `arr[i]` and `arr[j]` and emit `{ type: 'swap', indices: [i, j], pivotIndex, range: [low, high] }`.
       - Increment `i`.
   - If `i !== high`, swap `arr[i]` and `arr[high]` and emit `{ type: 'swap', indices: [i, high], pivotIndex: i, range: [low, high] }`.
   - Emit `{ type: 'markSorted', indices: [i] }`.
   - Recurse on `(low, i - 1)` and `(i + 1, high)`.
   - After top-level recursion finishes, emit `{ type: 'markSorted', indices: Array.from({ length: arr.length }, (_, k) => k) }`.
2. **`mergeSort.ts` (Top-Down Auxiliary MergeSort)**:
   - Maintain `aux = arr.slice()`.
   - Recursive `sort(low, high)`: if `low >= high` return; `mid = (low + high) >> 1`; `sort(low, mid)`; `sort(mid + 1, high)`; `merge(low, mid, high)`.
   - In `merge(low, mid, high)`:
     - Copy `arr[low..high]` into `aux[low..high]`.
     - Pointers `i = low`, `j = mid + 1`, write cursor `k = low`.
     - While `i <= mid && j <= high`:
       - Emit `{ type: 'compare', indices: [i, j], range: [low, high] }`.
       - Pick `val = aux[i] <= aux[j] ? aux[i++] : aux[j++]` (<= preserves stability).
       - Set `arr[k] = val` and emit `{ type: 'overwrite', index: k, value: val, range: [low, high] }`; `k++`.
     - Drain remaining `i <= mid` and `j <= high` with `overwrite` steps.
   - After top-level `sort(0, n - 1)` completes, emit `{ type: 'markSorted', indices: Array.from({ length: arr.length }, (_, k) => k) }`.

#### 2.4 Grid & Array Presets (`src/presets/`)
1. **`gridPresets.ts`**:
   - Default `start = { row: 11, col: 7 }`, `goal = { row: 11, col: 39 }` (both odd coordinates!).
   - **`generateRecursiveDivisionMaze(rows, cols, start, goal)`**:
     - Start with all `'empty'`.
     - Add outer perimeter `'wall'` on `row = 0`, `row = rows - 1`, `col = 0`, `col = cols - 1` (all even indices since `rows = 23, cols = 47`, max indices `22` and `46`).
     - Recursively divide interior odd-bounded chambers `(rMin, rMax, cMin, cMax)`:
       - Base case: if `rMax - rMin < 2 || cMax - cMin < 2`, return.
       - Choose orientation (`horizontal` if height > width, `vertical` if width > height, random on tie).
       - **Parity invariant**: ALWAYS pick wall line on an **even** coordinate within `[min + 1, max - 1]`, and ALWAYS carve the single passage opening on an **odd** coordinate within `[min, max]`. This guarantees a new wall never seals off an earlier passage!
     - Clear `cells[start.row][start.col] = 'empty'` and `cells[goal.row][goal.col] = 'empty'`.
   - **`generateRandomWalls(rows, cols, start, goal)`**: ~28% random `'wall'`, keeping `start` and `goal` empty.
   - **`generateWeightedScatter(rows, cols, start, goal)`**: ~26% `'weight'` (`cost = 5`) concentrated especially across the middle columns (`col` 14..32) + ~10% `'wall'`, specifically designed to showcase Dijkstra & A* routing around expensive terrain while BFS walks straight through it.
2. **`arrayPresets.ts`**:
   - Generate values normalized in `[8, 100]` (integers):
     - `random`: Fisher–Yates shuffle of evenly spaced values.
     - `nearlySorted`: Ascending values with `Math.max(2, Math.floor(size * 0.08))` nearby swaps (distance 1–4).
     - `reversed`: Strictly descending values.
     - `fewUnique`: 5 distinct stepped heights (`20, 40, 60, 80, 100`) shuffled.

#### 2.5 Unit Tests (`src/algorithms/__tests__/`)
Write Vitest tests covering:
- `MinHeap`: push/pop ordering and tie-breaking.
- `BFS`, `Dijkstra`, `A*`:
  - Unweighted open grid: all 3 find exact Manhattan shortest path length.
  - Fully walled-off goal: all 3 return `found: false, pathLength: 0`.
  - Weighted barrier wall of `cost = 5` with a 2-step longer `cost = 1` detour: `Dijkstra` and `A*` achieve strictly lower `totalCost` than `BFS`, and `Dijkstra.totalCost === AStar.totalCost`, while `AStar.visitedCount <= Dijkstra.visitedCount`.
- `QuickSort` & `MergeSort`:
  - Replay `swap` and `overwrite` steps from `steps[]` on random, reversed, duplicate-heavy, single-element, and already-sorted arrays; assert final array matches `input.slice().sort((a, b) => a - b)`.

**Phase 2 Gate**: Run `npm test && npm run typecheck`. All tests MUST pass before proceeding.

---

### Phase 3: Deterministic Frame Builder & Playback Controller

#### 3.1 `src/engine/frameBuilder.ts`
Implement two pure functions:
1. `buildPathFrame(board: GridBoard, steps: PathStep[], stepCount: number): PathFrame`
   - Clamp `count = Math.max(0, Math.min(stepCount, steps.length))`.
   - Replay `steps[0 .. count - 1]` into `visualStates = new Uint8Array(board.rows * board.cols)`:
     - `'enqueue'`: if `Unvisited`, transition to `Frontier` and `frontierCount++`.
     - `'visit'`: if `Frontier`, `frontierCount--`; if not already `Visited`, `visitedSoFar++`; set `Visited` and `activePos = step.pos`.
     - `'path'`: set `Path`, push `step.pos` to `pathNodes`, `pathLengthSoFar = Math.max(0, pathNodes.length - 1)`, `costSoFar = step.costSoFar`, `activePos = step.pos`.
2. `buildSortFrame(initialValues: number[], steps: SortStep[], stepCount: number): SortFrame`
   - Clone `values = initialValues.slice()`, `barStates = new Uint8Array(values.length)`.
   - Loop `i = 0` to `count - 1`:
     - Apply persistent mutations (`swap`, `overwrite`, `markSorted`) and increment `comparisonsSoFar` / `writesSoFar`.
   - If `count > 0`, inspect ONLY `last = steps[count - 1]` to apply transient highlights (`Comparing`, `Mutating`, `Pivot`—without overwriting `Sorted` unless mutating) and `activeRange = last.range ?? null`.

#### 3.2 `src/engine/PlaybackController.ts`
Create a framework-agnostic class managing playback state:
- State fields: `stepIndex: number`, `totalSteps: number`, `isPlaying: boolean`, `stepsPerSecond: number` (default `120` for pathfinding, `90` for sorting).
- Methods: `loadTrace(totalSteps: number, autoPlay?: boolean)`, `play()`, `pause()`, `togglePlay()`, `stepForward()`, `stepBackward()`, `seek(index: number)`, `reset()`, `setSpeed(stepsPerSecond: number)`, `subscribe(listener: () => void): () => void`, `destroy()`.
- `requestAnimationFrame` loop:
  - Track `lastTimestamp`. Compute `dt = Math.min(0.05, (now - lastTimestamp) / 1000)` (clamping `dt` to `50ms` prevents massive jumps when switching browser tabs).
  - `accumulator += dt * stepsPerSecond`.
  - `const advance = Math.floor(accumulator)`. If `advance >= 1`, `accumulator -= advance`, `stepIndex = Math.min(totalSteps, stepIndex + advance)`, notify listeners.
  - When `stepIndex >= totalSteps`, set `isPlaying = false` and cancel `rAF`.

**Phase 3 Gate**: Run `npm run typecheck && npm test`. Add a quick unit test for `buildPathFrame` and `buildSortFrame` at `stepCount = 0`, mid-trace, and `steps.length` to verify backward/forward determinism.

---

### Phase 4: HiDPI Canvas Renderers & Interactive Grid Manipulation

#### 4.1 `src/canvas/dpiCanvas.ts`
- Helper `syncCanvasSize(canvas: HTMLCanvasElement, widthCss: number, heightCss: number): CanvasRenderingContext2D`:
  - Read `dpr = window.devicePixelRatio || 1`.
  - Only mutate `canvas.width = Math.round(widthCss * dpr)` and `canvas.height = Math.round(heightCss * dpr)` when dimensions actually changed (avoid unnecessary buffer clears).
  - Call `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`.

#### 4.2 `src/canvas/drawPathGrid.ts`
- Compute square `cellSize = Math.floor(Math.min((width - 16) / cols, (height - 16) / rows))` and center the grid (`offsetX`, `offsetY`). Export `pixelToGridPos(x, y, width, height, rows, cols): GridPos | null` using the exact same geometry math so mouse clicks map 1:1 to cells!
- Render layers cleanly:
  1. Canvas surface background (`#12151C`) and subtle 1px hairlines (`rgba(255, 255, 255, 0.055)`).
  2. Terrain & search states with slight rounded inset (`padding = 1.5px`):
     - `Wall`: solid charcoal-slate (`#2A3140`) with subtle top highlight.
     - `Weight (cost = 5)`: warm amber tint (`rgba(245, 158, 11, 0.18)`) + a clean geometric concentric diamond or `5` micro-pip at cell center so terrain remains clearly visible even after `Frontier` or `Visited` overlays are drawn!
     - `Frontier`: crisp sky-cyan (`rgba(56, 189, 248, 0.45)`).
     - `Visited`: deep slate-teal (`rgba(20, 184, 166, 0.24)`).
     - `Path` cells: luminous amber-gold (`#F59E0B`) fill + continuous `3px` rounded polyline (`ctx.lineJoin = 'round'`, `ctx.lineCap = 'round'`) connecting `pathNodes` centers from `start` to `goal`!
     - `activePos` head highlight: crisp white/cyan ring.
  3. `Start` (`#10B981` emerald badge with right chevron `>`) and `Goal` (`#F43F5E` coral-crimson target bullseye) drawn on top so they are always unmistakable.

#### 4.3 `src/canvas/drawSortBars.ts`
- Compute horizontal margins and `barWidth = (usableWidth - gap * (n - 1)) / n` (where `gap = n > 80 ? 1 : 2`).
- If `frame.activeRange` is non-null, draw a subtle top/bottom subarray range bracket (`[low .. high]`) so recursive QuickSort/MergeSort partitions are visually intuitive!
- Color bars by `BarVisualState`:
  - `Default`: cool steel (`#475569`)
  - `Comparing`: bright sky-cyan (`#38BDF8`)
  - `Mutating` (swap/overwrite): coral-red (`#F43F5E`)
  - `Pivot`: warm amber (`#F59E0B`)
  - `Sorted`: emerald (`#10B981`)
- If `n <= 32`, render compact `JetBrains Mono` numeric value labels above bars.

#### 4.4 Pointer Interactions on Pathfinding Canvas (`src/components/PathCanvasView.tsx`)
- Support three pointer drag gestures via `onPointerDown` / `onPointerMove` / `onPointerUp` (using `setPointerCapture`):
  1. **Dragging `Start` or `Goal`**: Moves `start` or `goal` to hovered non-wall cell (or temporarily ignores walls/clears destination). **Portfolio Polish Feature**: If a trace was already completed (`stepIndex > 0` and paused at end), moving `Start` or `Goal` immediately recomputes the selected algorithm and renders `stepIndex = newSteps.length` in real time (< 1ms), letting users watch the shortest path snap live around walls and weighted terrain!
  2. **Painting Walls / Weights / Erasing**: Clicking an empty cell paints the active `BrushTool` (`wall` or `weight`); clicking a cell that already matches the active brush switches that stroke to `'empty'` (toggle-erase ergonomics).

**Phase 4 Gate**: Run `npm run typecheck`.

---

### Phase 5: React UI Shell, Controls & Precision Studio Styling

#### 5.1 Design System (`src/styles/tokens.css` & `src/styles/app.css`)
- **Theme**: Architectural Obsidian Studio (neutral dark slate surfaces, tactile 1px hairline borders, crisp high-contrast typography—zero purple, zero neon box-shadows).
  - `--bg-app: #0B0D12`
  - `--bg-panel: #12161F`
  - `--bg-elevated: #191E2B`
  - `--border-subtle: rgba(255, 255, 255, 0.08)`
  - `--border-strong: rgba(255, 255, 255, 0.16)`
  - `--text-primary: #F1F5F9`
  - `--text-secondary: #94A3B8`
  - `--accent-emerald: #10B981`
  - `--accent-sky: #38BDF8`
  - `--accent-amber: #F59E0B`
  - `--accent-coral: #F43F5E`
- **Typography**: `Inter` for labels/buttons; `JetBrains Mono` with `font-variant-numeric: tabular-nums` on ALL counters, speeds, steps, and complexity badges so layout width never jitters during playback.
- **Viewport Layout**: Full-viewport (`100dvh`) studio layout that fits cleanly on a laptop screen without vertical scrolling on desktop (`grid-template-rows: auto auto 1fr auto`), gracefully wrapping on mobile/tablet widths.

#### 5.2 Control & Telemetry Components
1. **`TopNav.tsx`**:
   - Segmented Mode Switcher: `Pathfinding` | `Sorting`.
   - Algorithm Selector pills (`A* Search`, `Dijkstra`, `BFS` in Pathfinding; `QuickSort`, `MergeSort` in Sorting). Switching algorithms in Pathfinding preserves the current walls/weights so users can directly compare algorithms on the exact same board!
   - Context Controls:
     - Pathfinding: Brush selector (`Wall`, `Weight (5x)`, `Eraser`), Preset dropdown/buttons (`Recursive Maze`, `Weighted Frontier`, `Random Walls`), `Clear Path`, `Reset Board`.
     - Sorting: Array Size slider (`16`–`128`, default `64`), Preset buttons (`Random`, `Nearly Sorted`, `Reversed`, `Few Unique`), `Shuffle`.
2. **`TransportBar.tsx`**:
   - Primary `Visualize / Play / Pause` button + `Jump Start`, `Step Back`, `Step Forward`, `Jump End` icon buttons (inline crisp SVGs, accessible `aria-label`s).
   - Full-width **Timeline Scrubber** (`<input type="range" min={0} max={totalSteps} value={stepIndex} />`) showing `Step {stepIndex} / {totalSteps}`. Dragging the scrubber pauses auto-play and seeks immediately.
   - **Step Speed Controls**: Quick preset chips (`0.25x`, `1x`, `4x`, `Max`) synced with a smooth logarithmic speed slider (`1` to `1200` `steps/s`), displaying the exact `steps/s` readout in `JetBrains Mono`.
   - Keyboard shortcuts (bound on `window`, ignored when focused in inputs):
     - `Space`: Play / Pause (or start visualization if at step 0)
     - `ArrowLeft` / `ArrowRight`: Step Backward / Step Forward (pauses playback first)
     - `r`: Reset path / trace
3. **`TelemetryStrip.tsx`**:
   - Live metrics cards with `tabular-nums`:
     - Pathfinding: `Visited Nodes`, `Frontier Size`, `Path Length (hops)`, `Total Cost (weights)`, plus status badge (`Optimal Path Found`, `Suboptimal Weighted Path` when BFS crosses weights if applicable, or `Unreachable`).
     - Sorting: `Comparisons`, `Array Writes`, `Array Size`, `Subarray [low..high]`.
   - Algorithm Info Strip: concise 1-sentence explanation + `Time` and `Space` complexity badges + inline color key legend.

**Phase 5 Gate**: Run `npm run build` and `npm test`. Fix any TypeScript unused-variable or strictness errors.

---

### Phase 6: Final Verification, Visual QA & Portfolio `README.md`

1. Run full verification suite:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
2. Start dev server (`npm run dev`) and verify in a real browser:
   - Pathfinding: Generate *Weighted Frontier*, run `BFS` (observe high `Total Cost`), click `Clear Path`, switch to `Dijkstra` then `A*` (observe lower `Total Cost` and fewer `Visited Nodes` on `A*`).
   - Drag `Goal` after `A*` finishes and verify instant live path recomputation.
   - Step Backward (`ArrowLeft`), Step Forward (`ArrowRight`), drag Timeline Scrubber, and test `1 step/s` vs `Max` (`1200 steps/s`) speed.
   - Switch to `Sorting`, test `QuickSort` and `MergeSort` across presets and array sizes (`16` and `128`).
   - Resize viewport to verify sharp HiDPI rendering without canvas distortion.
3. Update `README.md` into a crisp, recruiter-ready portfolio document covering:
   - Feature highlights, architecture overview (deterministic step-trace engine + 60fps DPR-aware `<canvas>`), algorithm complexity comparison table, keyboard shortcuts, and `npm install && npm run dev` / `npm test` commands.

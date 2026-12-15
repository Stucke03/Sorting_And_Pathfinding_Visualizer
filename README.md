# Sorting & Pathfinding Algorithm Playground

An interactive, 60fps HTML5 `<canvas>` playground for exploring **A\* Search**, **Dijkstra's Algorithm**, **Breadth-First Search (BFS)**, **QuickSort**, and **MergeSort** with deterministic step-by-step playback, timeline scrubbing, and continuous speed controls.

**Live Demo:** https://stucke03.github.io/Sorting_And_Pathfinding_Visualizer/

---

## Key Features

- **Pathfinding Lab (Configurable Grid: `9 × 15` Exam Default, `15 × 29`, `23 × 47`)**
  - **Algorithms**: A\* Search (Manhattan heuristic with tie-breaking), Dijkstra's Algorithm, and BFS.
  - **Weighted Terrain (`5x` Cost)**: Paint `Wall` barriers or `Weight` terrain nodes to observe how Dijkstra and A\* route around expensive terrain while BFS minimizes unweighted hop count.
  - **Live Endpoint Recompute**: Drag the **Start** or **Goal** node after a search completes to watch the optimal path recompute in real time.
  - **Board Presets**: *Recursive Division Maze* (parity-invariant guaranteed solvable), *Weighted Frontier*, and *Random Walls*.
- **Graph Lab (Exam-Style Weighted Node & Edge Builder)**
  - **Interactive Builder**: Place labeled nodes (`A`, `B`, `C`…), connect weighted edges (`1`–`20`), drag nodes, set `START`/`GOAL`, or load *Exam Graph* and *Diamond Trap* presets.
  - **Algorithms**: Run A\*, Dijkstra, and BFS with live `g`-distance annotations and edge-weight midpoint badges.
- **Sorting Lab (`16`–`128` Elements)**
  - **Algorithms**: Lomuto **QuickSort** (with live pivot & subarray range bracket) and top-down **MergeSort** (auxiliary buffer with in-place visual overwrite).
  - **Distributions**: *Random*, *Nearly Sorted*, *Reversed*, and *Few Unique*.
- **Deterministic Playback & Speed Engine**
  - **Bidirectional Transport**: `Play / Pause`, `Step Backward`, `Step Forward`, `Jump to Start / End`, and an interactive **Timeline Scrubber**.
  - **Logarithmic Speed Control**: Smoothly scales from `1` to `1,200 steps/s` via a `requestAnimationFrame` delta-time accumulator, plus `0.25x`, `1x`, `4x`, and `Max` presets.
  - **Keyboard Shortcuts**: `Space` (Play/Pause), `ArrowLeft` / `ArrowRight` (Step Back/Forward), `R` (Reset trace).

---

## Architecture

The codebase separates pure algorithm execution from rendering and UI state:

1. **Pure Domain Layer (`src/algorithms/`, `src/presets/`)**: Synchronous functions return immutable step traces (`PathStep[]` or `SortStep[]`) with zero DOM or React dependencies, enabling deterministic replay and fast unit testing.
2. **Frame Reconstructor & Playback Engine (`src/engine/`)**: `buildPathFrame` and `buildSortFrame` deterministically reconstruct the exact visual state for any `stepIndex`, while `PlaybackController` drives 60fps `requestAnimationFrame` playback.
3. **HiDPI Canvas Layer (`src/canvas/`)**: `devicePixelRatio`-aware `<canvas>` renderers decoupled from React re-renders.

---

## Algorithm Complexity Reference

| Algorithm | Category | Time Complexity | Space Complexity | Weighted / Optimal |
| :--- | :--- | :--- | :--- | :--- |
| **A\* Search** | Pathfinding | $O((V + E) \log V)$ | $O(V)$ | Weighted & Optimal (admissible $h$) |
| **Dijkstra** | Pathfinding | $O((V + E) \log V)$ | $O(V)$ | Weighted & Optimal |
| **BFS** | Pathfinding | $O(V + E)$ | $O(V)$ | Unweighted (shortest hops only) |
| **QuickSort** | Sorting | $O(n \log n)$ avg / $O(n^2)$ worst | $O(\log n)$ | In-place (unstable) |
| **MergeSort** | Sorting | $O(n \log n)$ | $O(n)$ | Stable |

---

## Local Development & Testing

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Run unit tests (Vitest)
npm test

# Typecheck & build production bundle
npm run typecheck && npm run build
```

# HR Workflow Designer

A production-grade visual workflow builder for HR processes — built with React, TypeScript, React Flow, and Zustand.

---

## 1. Architecture Overview

The application follows a clean **layered architecture**:

```
UI Layer        → React components (canvas, nodes, forms, sidebar, simulation)
Logic Layer     → Custom hooks (useWorkflow), utils (validation, serializer)
State Layer     → Zustand store (workflowStore)
Data Layer      → Mock API (mockApi.ts)
Type Layer      → Shared TypeScript types (workflowTypes.ts, nodeConfig.ts)
```

Key architectural principles:
- **Separation of concerns**: UI components never talk to the store directly — they go through `useWorkflow` hook or use scoped store selectors.
- **Co-location**: Node visual config lives in `nodeConfig.ts` alongside types; form schema is data-driven, not hardcoded in components.
- **Immutable state**: All Zustand mutations create new arrays/objects; no in-place mutations.
- **Undo/Redo via snapshot stack**: Full state snapshots stored in `undoStack` / `redoStack` arrays (capped at 50 entries each).

---

## 2. Folder Structure

```
src/
├── components/
│   ├── canvas/
│   │   └── WorkflowCanvas.tsx     # React Flow integration, drag-drop, edge/node wiring
│   ├── nodes/
│   │   ├── BaseNode.tsx           # Shared node shell (handles, error state, selection ring)
│   │   ├── StartNode.tsx
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomationNode.tsx
│   │   └── EndNode.tsx
│   ├── forms/
│   │   ├── DynamicForm.tsx        # Renders fields from config schema
│   │   └── NodeFormPanel.tsx      # Sidebar panel shown on node selection
│   ├── sidebar/
│   │   └── NodeSidebar.tsx        # Drag source palette
│   └── sandbox/
│       └── SimulationPanel.tsx    # Run button + execution log stream
├── store/
│   └── workflowStore.ts           # Zustand store: nodes, edges, undo/redo, validation
├── api/
│   └── mockApi.ts                 # Mock GET /automations & POST /simulate
├── hooks/
│   └── useWorkflow.ts             # Encapsulates all canvas interactions
├── types/
│   ├── workflowTypes.ts           # Core domain types
│   └── nodeConfig.ts              # Visual + form schema per node type
└── utils/
    ├── validation.ts              # Cycle detection, connectivity, required fields
    └── serializer.ts              # JSON export/import
```

---

## 3. How to Run

**Prerequisites**: Node.js 18+ and npm/pnpm/yarn

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open in browser
# http://localhost:5173
```

**Build for production:**
```bash
npm run build
npm run preview
```

---

## 4. Design Decisions

### React Flow (not custom canvas)
React Flow provides robust handle-based connection, built-in drag-and-drop, MiniMap, Controls, and keyboard shortcuts out of the box. Building an equivalent from scratch would be ~1000+ lines with worse UX.

### Zustand over Redux / Context
Zustand gives a flat, composable store with minimal boilerplate. No providers needed at the root, and slices are trivial to extend. The store exposes direct actions rather than dispatching action objects — this keeps call sites simple and type-safe.

### Data-driven forms (`nodeConfig.ts`)
Form fields are declared as a `FormField[]` config array per node type. `DynamicForm` renders them generically. Adding a new node type requires only adding a config entry — no new form component needed.

### Snapshot-based Undo/Redo
Full deep-cloned snapshots are pushed before every mutating action. This is simple and correct for a canvas of this scale. For very large workflows (1000+ nodes) a diff/patch approach would be more efficient.

### Validation on demand
Validation runs explicitly (via "Validate" button or before simulation), not on every keystroke. This avoids noisy red borders while editing and keeps validation a deliberate action.

---

## 5. Core Features Implemented

| Feature | Status |
|---|---|
| Drag-and-drop nodes from sidebar | ✅ |
| Connect nodes with edges (React Flow handles) | ✅ |
| Delete nodes (Delete key, button) | ✅ |
| Delete edges (Delete key, React Flow selection) | ✅ |
| 5 custom node types with distinct visuals | ✅ |
| Dynamic form panel per node type | ✅ |
| Controlled form components | ✅ |
| Zustand state management | ✅ |
| Mock API (automations + simulate) | ✅ |
| Async simulation with step-by-step logs | ✅ |
| Validation: exactly 1 Start | ✅ |
| Validation: at least 1 End | ✅ |
| Validation: disconnected node detection | ✅ |
| Validation: cycle detection (DFS) | ✅ |
| Required-field validation per node | ✅ |

---

## 6. Bonus Features Implemented

| Bonus Feature | Status |
|---|---|
| Export workflow as JSON file | ✅ |
| Import workflow from JSON file | ✅ |
| Visual validation feedback (red borders, error messages in node) | ✅ |
| React Flow MiniMap | ✅ |
| React Flow Controls (zoom, fit view) | ✅ |
| Undo / Redo (stack-based, 50 levels) | ✅ |
| Node selection highlights with glow | ✅ |
| Node subtitle (live preview of config) | ✅ |
| Collapsible simulation panel | ✅ |

---

## 7. What Could Be Improved

- **Edge labels**: Show condition labels on edges (e.g., Approved / Rejected branches from Approval nodes).
- **Node templates**: Pre-built workflow templates (Onboarding, Offboarding, Leave Approval) loadable from the sidebar.
- **Persistence**: `localStorage` or IndexedDB to persist the graph across page refreshes.
- **Diff-based undo**: Replace snapshot stack with structural diffs for large workflow performance.
- **Backend integration**: Replace mock API with real REST/GraphQL endpoints; add auth.
- **Testing**: Unit tests for validation.ts, serializer.ts; integration tests for the store; E2E with Playwright.
- **Accessibility**: Full keyboard navigation for the canvas and ARIA labels on all interactive elements.
- **Multi-select operations**: Bulk move, delete, or configure multiple selected nodes at once.
- **Parallel branches**: Visual support for AND/OR split nodes to model concurrent workflow paths.

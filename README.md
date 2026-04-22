# HR Workflow Designer

## 🚀 Overview

The HR Workflow Designer is a visual workflow builder that enables users to design, validate, and simulate HR processes such as onboarding, approvals, and automated tasks.

The application is built using **React, TypeScript, React Flow, and Zustand**, focusing on modular architecture, scalability, and clean state management.

---

## 🧱 Architecture

The application follows a layered, modular architecture:

- **UI Layer** → React components (Canvas, Nodes, Sidebar, Forms, Simulation Panel)
- **Logic Layer** → Custom hooks (`useWorkflow`), utilities (validation, serialization)
- **State Layer** → Zustand store (`workflowStore`)
- **Data Layer** → Mock API (`mockApi.ts`)
- **Type Layer** → Shared TypeScript definitions (`workflowTypes.ts`, `nodeConfig.ts`)

### Key Design Principles

- **Separation of Concerns**: UI components are decoupled from state logic via hooks and store selectors
- **Data-driven Design**: Node configuration and forms are defined via schema (`nodeConfig.ts`)
- **Immutable State Updates**: All state changes create new objects (no mutations)
- **Scalability**: Adding new node types requires minimal changes

---

## 📁 Folder Structure

```
src/
├── components/
│   ├── canvas/         # React Flow integration
│   ├── nodes/          # Custom node components
│   ├── forms/          # Dynamic form + configuration panel
│   ├── sidebar/        # Node palette
│   └── sandbox/        # Simulation panel
├── store/              # Zustand store
├── hooks/              # Business logic (useWorkflow)
├── api/                # Mock API
├── types/              # TypeScript types + node config
└── utils/              # Validation + serialization
```

---

## ⚙️ Features Implemented

### Core Features

- Drag-and-drop workflow builder
- 5 node types:
  - Start, Task, Approval, Automation, End

- Node-to-node connections via edges
- Node selection and dynamic configuration panel
- Node and edge deletion
- Centralized state management (Zustand)

---

### Validation Engine

- Exactly one Start node required
- At least one End node required
- Cycle detection (DFS-based)
- Disconnected node detection
- Required field validation per node
- Visual error highlighting

---

### Simulation

- Step-by-step workflow execution
- BFS-based traversal
- Async execution with logs
- Node-specific execution messages

---

### State Management

- Zustand store with actions
- Undo / Redo (snapshot-based, 50 levels)
- Clean separation of UI and logic

---

### Bonus Features

- Export workflow as JSON
- Import workflow from JSON
- MiniMap and zoom controls (React Flow)
- Collapsible simulation panel
- Live node preview (subtitle updates)
- Clean dark UI (Tailwind CSS)

---

## ▶️ How to Run

### Prerequisites

- Node.js (v18 or above)
- npm / yarn / pnpm

### Steps

```bash
npm install
npm run dev
```

Open in browser:
http://localhost:5173

---

## 🧠 Design Decisions

### React Flow

Chosen for its robust node-based UI capabilities, built-in drag/drop, edge handling, and minimap support.

### Zustand (State Management)

Selected over Redux for:

- Minimal boilerplate
- Simpler API
- Better performance for localized updates

### Data-Driven Forms

Node configuration is defined via schema (`nodeConfig.ts`), allowing dynamic rendering of forms without hardcoding UI logic.

### Undo/Redo via Snapshots

State snapshots are stored before each mutation for simplicity and reliability.

### Validation Strategy

Validation is triggered explicitly (not on every keystroke) to improve user experience and avoid noise.

---

## 🧾 What I Completed vs Future Work

### ✅ Completed

- Fully functional drag-and-drop workflow builder
- Node connection and deletion
- Dynamic node configuration panel
- Workflow validation (start/end, cycles, disconnected nodes)
- Step-by-step simulation with logs
- Undo/Redo system
- Import/Export functionality
- Modular architecture with Zustand and React Flow

---

### 🔮 Future Improvements

- Backend integration (persist workflows)
- Role-based access (HR, Admin, Manager)
- Pre-built workflow templates
- Real-time collaboration (multi-user editing)
- Auto-layout algorithms for large graphs
- Edge labels for conditional flows
- Accessibility improvements (keyboard navigation, ARIA)
- Performance optimization using diff-based undo

---

## 👨‍💻 Author

Rajdeep Singh Arora

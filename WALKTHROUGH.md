# VectorShift Frontend Technical Assessment — Complete Walkthrough

> **Use this document as your interview script.** It covers every part of the assessment, explains the architecture, design decisions, and key code patterns.

---

## 📋 Assessment Overview

The task was to build a **visual AI pipeline builder** — a drag-and-drop workflow editor where users can:
1. Drag different node types onto a canvas
2. Connect them with edges to form a data pipeline
3. Submit the pipeline to a backend that analyzes it

The assessment had **4 Parts**:

| Part | Task | Key Files |
|------|------|-----------|
| **Part 1** | Node Abstraction | `BaseNode.js`, all node files |
| **Part 2** | Styling | `index.css`, all components |
| **Part 3** | Text Node Logic | `textNode.js` |
| **Part 4** | Backend Integration | `submit.js`, `main.py` |

---

## Part 1: Node Abstraction

### The Problem
The starter code had 3 hardcoded nodes (`inputNode`, `outputNode`, `llmNode`) with **duplicated JSX, duplicated handle logic, and duplicated styling**. Adding a new node type meant copy-pasting 50+ lines of boilerplate.

### My Solution: Config-Driven BaseNode

I created a single reusable [BaseNode.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/nodes/BaseNode.js) component that accepts a **config object** and renders any node type from it.

```mermaid
graph TD
    A["BaseNode.js (Reusable Engine)"] --> B["inputNode.js"]
    A --> C["outputNode.js"]
    A --> D["llmNode.js"]
    A --> E["textNode.js (Custom)"]
    A --> F["apiNode.js"]
    A --> G["filterNode.js"]
    A --> H["timerNode.js"]
    A --> I["notificationNode.js"]
    A --> J["conditionalNode.js"]
```

#### How the Config System Works

Every node is just a **config object + one-liner export**. For example, the LLM node ([llmNode.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/nodes/llmNode.js)):

```javascript
const config = {
  title: 'LLM',
  icon: '🤖',
  color: 'text-purple-400',
  handles: [
    { type: 'target', position: 'left', id: 'system', label: 'System' },
    { type: 'target', position: 'left', id: 'prompt', label: 'Prompt' },
    { type: 'source', position: 'right', id: 'response', label: 'Response' },
  ],
  fields: [
    { type: 'display', key: 'info', content: 'This is a Large Language Model node...' },
  ],
};

export const LLMNode = (props) => <BaseNode config={config} {...props} />;
```

> **Key talking point:** "I used the **composition pattern** — instead of inheritance or copy-paste, each node is a pure data config that the BaseNode engine interprets. This means adding a new node type takes ~15 lines of config, not 100 lines of JSX."

#### BaseNode Internals

The `BaseNode` component handles:
- **Field rendering**: Reads `fields[]` array and renders `<input>`, `<select>`, `<textarea>`, or display-only text based on `field.type`
- **Handle management**: Reads `handles[]` array, groups them by position (`left`, `right`, `top`, `bottom`), and renders ReactFlow `<Handle>` components with smart spacing
- **State management**: Uses `useState` + `useMemo` to initialize field values from config defaults, and calls `useStore().updateNodeField()` on change

#### The 5 New Nodes I Created

| Node | Purpose | Handles | Fields |
|------|---------|---------|--------|
| **API** | HTTP request node | 1 input, 1 output | URL, Method (GET/POST/PUT/DELETE) |
| **Filter** | Data filtering | 1 input, 1 output | Filter key, Operator, Value |
| **Timer** | Delayed execution | 1 input, 1 output | Duration, Unit (ms/s/min) |
| **Notification** | Alert/message | 1 input | Message, Channel (email/slack/sms) |
| **Conditional** | If/else branching | 1 input, 2 outputs (True/False) | Condition, Comparator, Compare Value |

---

## Part 2: Styling

### Design System

I implemented a **premium dark-mode UI** using Tailwind CSS v3 with the `Inter` font family:

| Element | Style |
|---------|-------|
| **Background** | `bg-slate-950` (#020617) |
| **Node cards** | `backdrop-blur-lg bg-slate-900/60` (glassmorphism) |
| **Node headers** | `bg-black/20` with `border-b border-slate-700/50` |
| **Form inputs** | `bg-slate-950 border-slate-800` with `focus:ring-purple-500` |
| **Edges** | Animated indigo glow (`#818cf8`) with `drop-shadow` |
| **Handles** | `w-3 h-3` circles with `hover:bg-indigo-400 hover:scale-125` |

#### Key Styling Features

1. **Glassmorphic Nodes**: Every node uses `backdrop-blur-lg bg-slate-900/60` so the dot-grid canvas subtly shows through
2. **Animated Edges**: Connected edges pulse with an indigo glow animation (`filter: drop-shadow(0 0 6px rgba(129, 140, 248, 0.8))`)
3. **Node Pop-In Animation**: Nodes animate in with a spring-physics pop when dropped (`cubic-bezier(0.175, 0.885, 0.32, 1.275)`)
4. **Selection States**: Selected nodes get `border-purple-500` with a `shadow-[0_0_25px_rgba(168,85,247,0.25)]` glow
5. **Color-Coded Node Types**: Each node type has a distinct accent color (LLM=Purple, API=Blue, Timer=Emerald, etc.)

#### Layout

- **Left Sidebar**: Node palette with search/filter functionality ([toolbar.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/toolbar.js))
- **Top Navigation**: Glassmorphic floating bar with "Clear" and "Execute Pipeline" buttons ([App.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/App.js))
- **Canvas**: ReactFlow canvas with dot-grid background, floating minimap, and controls ([ui.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/ui.js))

---

## Part 3: Text Node Logic

### The Problem
The Text node needed to:
1. **Auto-resize** width and height based on the text content
2. **Parse `{{ variable }}` patterns** from the text dynamically
3. **Create input handles** on the left side for each detected variable
4. **Handle edge cases**: invalid names, duplicates, variable removal

### My Solution ([textNode.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/nodes/textNode.js))

```mermaid
graph LR
    A["User types: Hello {{name}}, your age is {{age}}"] --> B["Regex Parser"]
    B --> C["variables = ['name', 'age']"]
    C --> D["2 dynamic left-side Handle components"]
    A --> E["Auto-resize: measure text → update width/height"]
```

#### Variable Parsing Logic

```javascript
// Regex extracts variable names from double-curly-brace patterns
const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
```

- Uses a **regex with named capture groups** to find all `{{ variableName }}` patterns
- Filters out **duplicates** using `[...new Set(matches)]`
- Only accepts **valid JavaScript identifier names** (`[a-zA-Z_$][a-zA-Z0-9_$]*`)
- When a variable is **removed** from the text, the corresponding handle disappears and any connected edge is automatically cleaned up by ReactFlow

#### Auto-Resize Logic

```javascript
// Hidden <span> measures the actual rendered text dimensions
const span = document.createElement('span');
span.style.font = '14px monospace';
span.textContent = longestLine;
document.body.appendChild(span);
const measuredWidth = span.offsetWidth;
document.body.removeChild(span);
```

The node measures the text content using a hidden DOM element and dynamically adjusts its `minWidth` and row count.

#### Handle Spacing

Handles are distributed using a **safe-zone algorithm**:
```javascript
const topVal = `calc(55px + ((100% - 75px) / ${total}) * ${index + 0.5})`;
```
This keeps handles in the body area (below the 44px header) and prevents them from overlapping, even with many variables. The node also **auto-grows its height** (`minHeight = 75 + count * 36px`) to accommodate any number of variables.

---

## Part 4: Backend Integration

### Architecture

```mermaid
sequenceDiagram
    participant User
    participant React as React Frontend
    participant FastAPI as FastAPI Backend

    User->>React: Click "Execute Pipeline"
    React->>React: Validate nodes.length > 0
    React->>React: Show loading toast
    React->>FastAPI: POST /pipelines/parse {nodes, edges}
    FastAPI->>FastAPI: Count nodes & edges
    FastAPI->>FastAPI: Run Kahn's Algorithm (DAG check)
    FastAPI-->>React: {num_nodes, num_edges, is_dag}
    React->>User: Show success toast with results
```

### Frontend: [submit.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/submit.js)

The `SubmitButton` component:
1. Reads `nodes` and `edges` from the Zustand store using a **shallow selector** (performance optimization)
2. Validates that at least one node exists
3. Shows a **loading toast** (`sonner` library) that transitions to success/error
4. Sends a `POST` request with the full `{nodes, edges}` payload as JSON
5. Displays results in a styled toast showing node count, edge count, and DAG status

### Backend: [main.py](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/backend/main.py)

The FastAPI backend:
1. **CORS middleware** configured to accept requests from `localhost:3000`
2. **Pydantic models** (`Node`, `Edge`, `PipelineRequest`, `PipelineResponse`) for type-safe validation with `extra = "allow"` to handle ReactFlow's additional fields
3. **DAG Detection** using **Kahn's Algorithm** (topological sort via BFS):

```python
def is_dag(nodes, edges):
    # Build adjacency list and in-degree map
    for edge in edges:
        adj[edge.source].append(edge.target)
        in_degree[edge.target] += 1

    # BFS from all nodes with in-degree 0
    queue = deque([n for n in node_ids if in_degree[n] == 0])
    visited_count = 0

    while queue:
        current = queue.popleft()
        visited_count += 1
        for neighbor in adj[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    # If visited all nodes → no cycles → it's a DAG
    return visited_count == len(node_ids)
```

> **Key talking point:** "I chose Kahn's algorithm because it's optimal at O(V+E) time complexity, and it naturally handles disconnected components. If there's a cycle, the nodes in the cycle will never reach in-degree 0, so `visited_count` will be less than the total node count."

---

## State Management: [store.js](file:///c:/Users/LENOVO/Desktop/vetorShift'YC_assignment/frontend_technical_assessment/frontend/src/store.js)

I used **Zustand** for state management (lightweight alternative to Redux):

| Action | Purpose |
|--------|---------|
| `nodes` / `edges` | Core state arrays |
| `getNodeID(type)` | Auto-incrementing ID generator per node type |
| `addNode(node)` | Adds a new node to the canvas |
| `clearPipeline()` | Resets the entire canvas state |
| `onNodesChange()` | Handles drag, resize, delete via ReactFlow's `applyNodeChanges` |
| `onEdgesChange()` | Handles edge updates via ReactFlow's `applyEdgeChanges` |
| `onConnect()` | Creates new edges with `smoothstep` type and animated arrows |
| `updateNodeField()` | Updates individual field values within a node's data |

> **Key talking point:** "I used Zustand instead of React Context or Redux because it has zero boilerplate, supports selectors with shallow comparison out of the box, and doesn't cause unnecessary re-renders."

---

## File Structure

```
frontend/
├── src/
│   ├── App.js           → Root layout (sidebar + canvas + top nav)
│   ├── ui.js            → ReactFlow canvas with controls, minimap, background
│   ├── toolbar.js       → Left sidebar with search + draggable node palette
│   ├── draggableNode.js → Individual draggable node pill in sidebar
│   ├── submit.js        → Execute Pipeline button + API call logic
│   ├── store.js         → Zustand global state (nodes, edges, actions)
│   ├── index.css         → Global styles, animations, ReactFlow overrides
│   └── nodes/
│       ├── BaseNode.js        → Reusable node engine (config-driven)
│       ├── textNode.js        → Custom text node with variable parsing
│       ├── inputNode.js       → Simple input node (config-based)
│       ├── outputNode.js      → Simple output node (config-based)
│       ├── llmNode.js         → LLM node (config-based)
│       ├── apiNode.js         → API request node (config-based)
│       ├── filterNode.js      → Data filter node (config-based)
│       ├── timerNode.js       → Timer/delay node (config-based)
│       ├── notificationNode.js → Notification node (config-based)
│       └── conditionalNode.js → If/else branching node (config-based)
│
backend/
├── main.py              → FastAPI server with DAG detection
```

---

## Tech Stack Summary

| Technology | Purpose |
|-----------|---------|
| **React** | UI framework |
| **ReactFlow** | Drag-and-drop canvas for nodes and edges |
| **Zustand** | Lightweight state management |
| **Tailwind CSS v3** | Utility-first styling |
| **Sonner** | Toast notifications |
| **FastAPI** | Python backend API |
| **Pydantic** | Request/response validation |

---

## 🎥 Video Demo Script (Suggested Order)

1. **Open the app** → Show the dark glassmorphic UI, sidebar, and empty canvas
2. **Drag nodes** → Drag an Input, Text, LLM, and Output node onto the canvas (show pop-in animation)
3. **Text node demo** → Type `Hello {{name}}, you are {{age}} years old` → Show dynamic handles appearing
4. **Connect nodes** → Draw edges between nodes (show animated glowing connections)
5. **Show Conditional** → Drag a Conditional node, show True/False branching handles
6. **Submit pipeline** → Click "Execute Pipeline" → Show the toast with node count, edge count, DAG=Yes
7. **Create a cycle** → Connect Output back to Input → Submit again → Show DAG=No
8. **Explain code** → Walk through BaseNode config pattern, Text node regex, Kahn's algorithm

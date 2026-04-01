# Maritime Health Atlas - Robustness & Resilience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Maritime Health Atlas into a resilient, state-driven application that handles network failures and malformed data with professional UI patterns.

**Architecture:** State-Driven Resilience using a global `AppState` object and a reactive rendering pipeline.

**Tech Stack:** Vanilla JavaScript, Leaflet.js, Tailwind CSS.

---

### Task 1: Core State Structure & Initial Modularization
**Goal:** Initialize the `AppState` and prepare `main.js` for reactive rendering.

**Files:**
- Modify: `app/main.js`

- [ ] **Step 1: Define `AppState` and global constants**
- [ ] **Step 2: Initialize `AppStatus` in `DOMContentLoaded`**
- [ ] **Step 3: Commit**

### Task 2: The Sanitization Pipeline
**Goal:** Implement data cleaning and coordinate validation logic.

**Files:**
- Modify: `app/main.js`

- [ ] **Step 1: Implement `sanitizeHospitalData` function**
- [ ] **Step 2: Update `fetchData` to use the pipeline and handle errors**
- [ ] **Step 3: Commit**

### Task 3: UI Implementation for Error & Empty States
**Goal:** Add HTML components for the "Empty State" and specialized CSS for "Warning Cards".

**Files:**
- Modify: `app/index.html`
- Modify: `app/styles.css`

- [ ] **Step 1: Add Empty State template to `index.html`**
- [ ] **Step 2: Add CSS for Warning Cards and Error States in `styles.css`**
- [ ] **Step 3: Commit**

### Task 4: Reactive Rendering Logic
**Goal:** Update `renderUI`, `renderList`, and `renderMarkers` to react to `AppState.status`.

**Files:**
- Modify: `app/main.js`

- [ ] **Step 1: Implement `renderUI` switcher**
- [ ] **Step 2: Update `renderList` to handle Warning Cards**
- [ ] **Step 3: Update `renderMarkers` with coordinate check**
- [ ] **Step 4: Commit**

### Task 5: Final Polish & Verification
**Goal:** Connect the top sync status to the current connection health.

**Files:**
- Modify: `app/main.js`

- [ ] **Step 1: Implement `updateSyncDisplay`**
- [ ] **Step 2: Commit**

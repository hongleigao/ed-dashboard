# Design Spec: Maritime Health Atlas - Robustness & Resilience Improvement

**Date:** 2026-04-01
**Topic:** Improving Application Robustness and User-Friendly Error Handling

## 1. Problem Statement
The current application relies on a linear `fetch-and-render` pattern which is vulnerable to:
- Network failures (CORS issues, server outages).
- Malformed API data (missing coordinates, null/broken wait times).
- Inconsistent UI states (no clear "Loading" or "Error" indicators).

## 2. Proposed Solution: State-Driven Resilience
A new architecture that manages the application lifecycle through defined states (`IDLE`, `LOADING`, `SUCCESS`, `ERROR`).

### 2.1 Global App State
Introduces a central state object in `main.js`:
```javascript
const AppState = {
    status: 'IDLE', // 'IDLE', 'LOADING', 'SUCCESS', 'ERROR'
    lastError: null,
    lastUpdated: null,
    data: [],
    filteredData: []
};
```

### 2.2 Sanitization & Validation Pipeline
Before data reaches the UI, it passes through a validation layer:
- **Level 1 (Essential):** Discard records missing a name.
- **Level 2 (Coordinate Check):** Skip marker placement if lat/lng is (0,0) or missing.
- **Level 3 (Wait Time Check):** If wait data is missing/null/"-", flag for "Check at Facility" state.

## 3. UI & UX Components

### 3.1 Full-Page "Empty State"
When `AppState.status === 'ERROR'`, replace the sidebar and map area with:
- **Icon:** Large `cloud_off` or `emergency` icon.
- **Headline:** "Service Temporarily Unavailable".
- **Subtext:** A clear explanation of the potential cause (outage, network restriction).
- **Action:** A prominent "Retry Connection" button.

### 3.2 "Warning Card" State
For hospitals with "broken" but present data:
- **Visuals:** 80% opacity, dotted border, and disabled hover/click effects.
- **Wait Time:** Replaced with a "Check at Facility" badge in Slate/Grey.

### 3.3 Stale Data Treatment
If a sync fails but old data exists:
- Keep the old data visible.
- Change the Top Sync Status to a **Warning Yellow** ("Connection Lost - Using Old Data").
- Display the last successful sync time clearly.

## 4. Implementation Strategy
- **Modularize Renderers:** Separate `renderLoading()`, `renderError()`, and `renderSuccess()` logic.
- **Defensive Markers:** Use a `safeAddMarker` function to prevent map-breaking errors.
- **Retry Mechanism:** Implement an `onRetry` handler for the Empty State button.

## 5. Success Criteria
- The application never "crashes" due to missing API fields.
- Users are never left with a blank or broken interface during outages.
- Clear distinction between "Healthy" data and "Check at Facility" hospitals.

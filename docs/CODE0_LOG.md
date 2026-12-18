# Code0 Development Activity Log — ReproDock

This document records actual usage of the Code0 VS Code extension during the development of **ReproDock** for the Frigga Cloud Software Developer assessment.

## Activity 1: Workspace Setup & Extension Verification
- **Tool:** Code0 VS Code Extension
- **What was done:** Opened the Code0 panel in VS Code to inspect the `reprodock` project workspace and verify the sign-in/repository workflow alongside `src/app/page.tsx`.
- **Outcome:** Confirmed the extension was installed, accessible, and ready inside the VS Code sidebar.
- **Verification:** Visually verified the Code0 panel and Explorer tabs in VS Code.

## Activity 2: Reproducibility Score Design
- **Tool:** Code0 VS Code Extension / Architecture Planning
- **Goal:** Design a transparent, deterministic 0–100 Reproducibility Score breakdown instead of an opaque number:
  - Steps to reproduce: 25 pts
  - Expected & Actual results: 20 pts
  - Environment info (Browser/OS): 20 pts
  - Screenshot attachment: 15 pts
  - Verified Pass result: 20 pts
- **Outcome:** Implemented `calcReproScore()` inside `src/app/page.tsx` so every bug displays a verifiable score.
- **Verification:** Tested in the browser (`http://localhost:3000`); clicking **Pass** updates the status to `Verified` and increases the score by 20 points.

## Activity 3: Manual Functional Testing
- **What was done:** Verified creating a bug report, filtering/searching by ID or title, toggling statuses (`Open`, `Investigating`, `Fixed`, `Verified`, `Reopened`), clicking **Pass/Fail**, deleting a bug, and checking timestamped entries in the **Activity & Audit History** panel.
- **Outcome:** All core UI flows work without console errors.
- **Verification:** Confirmed live updates on `http://localhost:3000`.
# ReproDock — Developer Bug Reproduction & Fix Verification Platform

ReproDock is a web application built for the **Frigga Cloud Software Developer Assessment** to help teams report bugs with structured reproduction details, calculate a transparent Reproducibility Score, manage bug statuses, and verify fixes with Pass/Fail audit tracking.

## Key Features
- **Dashboard & Metrics:** Live count of Total bugs, Verified fixes, and Average Reproducibility Score.
- **Bug Management (CRUD):** Create and delete bug reports with title, environment (Browser/OS), assignee, priority, expected vs. actual results, steps to reproduce, and screenshot attachment name.
- **Transparent Reproducibility Score (0–100):**
  - Steps to reproduce: 25 pts
  - Expected & Actual results: 20 pts
  - Environment info: 20 pts
  - Screenshot attachment: 15 pts
  - Verified Pass result: 20 pts
- **Search & Status Filtering:** Filter bugs by ID/title and status (`Open`, `Investigating`, `Fixed`, `Verified`, `Reopened`).
- **Fix Verification & Audit History:** One-click **Pass** (marks `Verified`) and **Fail** (marks `Reopened`) with timestamped activity log.

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Version Control:** Git & GitHub
- **AI Development Tool:** Code0 VS Code Extension (documented in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md))

## Local Setup & Run
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

## Manual Verification Tests
| Test Case | Action | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| TC-01 | Add a new bug with title, steps, env, expected/actual | Bug appears at top of list with `Open` status | Passed |
| TC-02 | Click **Pass** on a bug | Status changes to `Verified`, score updates (+20), audit log records it | Passed |
| TC-03 | Click **Fail** on a bug | Status changes to `Reopened`, audit log records it | Passed |
| TC-04 | Search by bug ID/title and filter by status | Only matching bugs are displayed | Passed |

## AI Tool Usage
Genuine Code0 development activities are logged in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md).
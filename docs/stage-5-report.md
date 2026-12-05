# Stage 5 Report: Project Closure

**Team:** SensorX (SAU-0226-Team 15)  
**Project:** Air Quality Monitoring System - LPG Leak Detection MVP  
**Stage dates:** 22 November - 5 December 2026  
**Team:** Abdulrahman Asiri (Backend, SCM), Khalid Aloraini (Frontend and design), Abdulmalik Alaqeel (Hardware, Database, Project Manager)

This report closes the project. It compares what was delivered with the three objectives in the [Project Charter](stage-2%20project%20charter.md), gives the final metrics, records what the team learned, and summarizes the team retrospective. Every number in it can be checked in the repository or on production; the figures were measured on `develop` at commit `13eb682` (30 November 2026).

## Deliverables

| Deliverable | Where |
| --- | --- |
| Final report: results, lessons learned, retrospective | This document: [results](#1-results-summary), [lessons](#2-lessons-learned), [retrospective](#3-team-retrospective) |
| Landing page | <https://air-quality-monitoring-system-production-534c.up.railway.app/landing/> |
| Live application | <https://air-quality-monitoring-system-production-534c.up.railway.app> |
| Demo video (2 to 3 minutes) | [Google Drive](https://drive.google.com/file/d/1cFycA9qX1uMmGzBwjAxMhkRvjumrpcjT/view?usp=sharing) · [MP4 Arabic](demo/gas-monitor-demo-ar.mp4) · [MP4 English](demo/gas-monitor-demo-en.mp4) |
| Presentation slides (PDF) | [stage-5-slides.pdf](stage-5-slides.pdf) |
| Source repository | <https://github.com/abdularhman2341/air-quality-monitoring-system> |
| Earlier stages | [Stage 1](stage-1-report.md), [Charter](stage-2%20project%20charter.md), [Stage 3](stage-3-report.md), [Stage 4](stage-4-report.md) |

---

## 1. Results Summary

### 1.1 What the MVP does

Gas Monitor is an ESP32 device with a Figaro TGS2610-D00 LPG sensor, a buzzer and an LED, connected to a web application.

| Function | How it works |
| --- | --- |
| Local alarm | The device decides the alarm itself and sounds the buzzer and LED with or without internet. |
| Live dashboard | Current reading, threshold, last reading time and connection state for each device, updated live through Socket.IO. A device that goes offline during a leak is shown as **Lost during a leak**, not as a grey Offline. |
| Email alerts | One email when an alarm starts and one when it ends, at most one per device every 10 minutes, sent through Resend from the team's own domain. |
| History | Every reading and alert by device and date, with the start, end and peak of each alert, and CSV export of all pages (up to 20,000 rows). |
| Several devices, one account | A device is linked with its MAC address and a pairing code; each account sees only its own devices. |
| Accounts | Sign-up activated by an emailed code, password reset by code, sign-in limits, session timeout. |
| Admin dashboard | Full control over users, devices, readings and alerts, with an action log. |
| Two languages | The whole interface in Arabic (right to left) and English. |

### 1.2 Objectives from the Project Charter

The charter set three SMART objectives for 21 November 2026.

| Objective | Result | Evidence |
| --- | --- | --- |
| **O1** Readings from a physical device are stored with the device and time and shown on the dashboard | **Met.** The data path was checked end to end on 24 October and again with two real devices on production. **Not met:** the reference test of the concentration estimate (part of the acceptance criteria). | [Stage 4, Section 6](stage-4-report.md#6-final-integration-and-qa-testing); calibration in [Section 1.4](#14-what-was-not-delivered) |
| **O2** Local buzzer and LED on alarm, independent of the internet; web alert shown and stored when connected | **Met.** Physical lighter test with no internet; real-device test on production on 11 November (alert opened and closed, both emails received). | [Stage 4, Section 6.4](stage-4-report.md#64-manual-and-end-to-end-tests-on-production); `backend/tests/ingestion.test.js` |
| **O3** One account monitors several devices; another account cannot reach them | **Met.** Two physical devices on one account; a second account gets 404 for another user's data and 409 for a device already linked. | `backend/tests/devices.test.js`; [Stage 4, Section 6.1](stage-4-report.md#61-test-plan-by-objective) |

**Scope.** Everything in the charter's "In Scope" table was delivered except the documented validation of the concentration estimate. Three things were added at the mentor's request and were not in the charter: the admin dashboard, codes sent by email (sign-up and password reset), and email alerts through a third-party provider.

**Risks.** Two of the four charter risks happened:

| Risk | What happened |
| --- | --- |
| R1 Concentration accuracy cannot be verified in time | Happened. No reference gas instrument was available, so the sensor is not calibrated. Following the charter, every value on the dashboard is labeled as an estimate and no accuracy is claimed. |
| R2 Integration delays from different message formats | Avoided. The data contract (topics, fields, MAC format) was agreed at the start of Sprint 1 (card S1-01, by 14 October). |
| R3 Network loss stops readings and alerts | Handled for the alarm: it runs on the device, and the dashboard shows Offline about 45 seconds after the connection drops. One gap remains: a leak that starts and ends while the device is offline is missing from the web history (bug #41, open). |
| R4 Time pressure and overlapping tasks | Happened in Sprint 3, when the mentor meetings added the admin dashboard, codes by email and email alerts. See [Section 3.2](#32-what-challenges-did-we-face-and-how-were-they-resolved). |

### 1.3 Metrics

| Metric | End of Stage 4 (21 Nov) | End of Stage 5 (30 Nov) |
| --- | --- | --- |
| Backend tests (Jest) | 268 in 18 files | **308 in 20 files** |
| Frontend tests (Vitest) | 115 in 11 files | **286 in 23 files** |
| Backend line coverage | 94.2% | **94.5%** |
| Backend statements / functions / branches | 93.0% / 92.5% / 81.8% | **93.4% / 93.3% / 82.8%** |
| Bugs recorded | 62 | 63 |
| Bugs fixed | 24 (39%) | **50 (79%)** |
| Bugs open | 38 | **13** (12 firmware, 1 frontend) |
| Critical and high fixed | 9 of 12 | 9 of 12 (the 3 open ones are firmware) |
| Frontend functions over 25 lines | 17 | **0** (now a lint error) |
| Largest source file | 400 lines or fewer | 380 lines (`backend/src/models/Device.js`) |

All tests pass in GitHub Actions on every pull request, together with lint, the frontend build, the firmware compile and a check of the broker script. To reproduce, see [Running the Tests](../README.md#running-the-tests).

**What Stage 5 added (pull requests #154 to #168, 22 to 30 November):**

| Pull request | Change | Proof that it works |
| --- | --- | --- |
| #156 | Every frontend page split so no function is longer than 25 lines (the mentor's standard); the limit is now a lint error | 87 characterization tests written on the old code first and passing before and after; 240 deliberate code changes (mutations), 237 caught, the other 3 change nothing |
| #158 | B4, B5 (alerts and ingestion) | Tests fail on the old code; mutations 23 of 25 caught, the other 2 change nothing |
| #159 | F5, F6, F7, F8 (export, device state, MAC, lost during a leak) | Mutations 40 of 40 caught |
| #161 | B7, B8, B10, B11, B13, C1, C2 and the backend lint warnings | Mutations 31 of 31 caught; backend lint 0 warnings |
| #162 | F10 to F20 and C3 (frontend low-severity bugs) | Mutations 107 of 107 caught |
| #163 | 101 files lost their executable bit | No code change |
| #166 | Stage 4 report corrected to the end of the stage; B9 fixed for the user's History | Mutations 3 of 3 caught |
| #168 | Landing page served at `/landing/` on the app's own domain | 6 tests; mutations 14 of 14 caught |
| #154, #157, #160, #164, #167 | Releases from `develop` into `main` | |
| #155, #165 | `main` brought back into `develop` | No file changes in #165 |

### 1.4 What was not delivered

| Item | Status |
| --- | --- |
| Reference test of the concentration estimate (S3-05) | Not done: no reference instrument. Values are labeled as estimates. |
| 12 firmware bugs, including three high-severity: W2 (a cut sensor wire reads as clean air), W3 (the warm-up returns every 49.7 days), #41 (a leak during an outage is missing from the history) | Open GitHub issues owned by the firmware developer. Most need a change on the device and a physical test. |
| F21: one failed refresh of the device list hides the dashboard until the next good load | Found on 25 November while reading the code line by line. Open. |

---

## 2. Lessons Learned

### 2.1 What went well, and why

| What went well | Why it worked |
| --- | --- |
| Agreeing the data contract before writing code | The firmware, backend and frontend were built in parallel against the same topics and fields, and the first end-to-end test passed on 24 October. |
| Deploying to production in the first week | Every later feature was tested on the real environment, not only on a laptop. |
| Deciding the alarm on the device | O2 never depended on the server, the broker or the network. |
| Writing the test before the fix | From 11 November every bug fix starts with a test that fails on the old code, so each fix is proven by a test that would catch it coming back. |
| Mutation testing on risky changes | Breaking the code on purpose showed which fixes the tests really protect. It found a weak test in B4 that passed on both the old and the new code. |
| Characterization tests before refactoring | Recording what the old code did before splitting it let the team reshape every frontend page with no change in behaviour. |

### 2.2 Challenges and how they were addressed

| Challenge | How it was addressed |
| --- | --- |
| New requirements arrived during Sprint 3 (admin dashboard, codes by email, email alerts) | Each new requirement got a Trello card the same day it arrived, and the sprint was replanned around them. |
| The code size standard (files up to 400 lines, functions up to 25) came in the last week of Stage 4 | Done in two steps, files on 21 November (#148) and functions on 23 November (#156), each protected by characterization tests. |
| Some bugs were bigger than their description. B5 looked like "one optional field rejects a reading" | The test showed that a refused message was never acknowledged, so the broker kept resending it and ingestion stopped for every device. Fixed in #158. |
| Release history broke when two releases were squash-merged (#157, #160) | #165 recorded `main` in `develop` without changing any file. Since then every release is a merge commit (#164, #167). |
| The Stage 4 report was written before the last pull requests of 21 November | It was checked against the commit of that date and corrected in #166. |
| No reference instrument for calibration | The charter's rule was followed: values are shown as estimates and no accuracy is claimed. |

### 2.3 What we would do differently

1. **Plan calibration at the charter stage.** Book a reference instrument and a supervisor in Stage 2, not Stage 4.
2. **Turn on code size limits on day one.** Lint rules from the first commit avoid a large refactor at the end.
3. **Test the firmware beyond compiling.** CI only compiles the sketch. Unit tests for the alarm and warm-up logic could catch bugs like W3 and W13 without the device.
4. **Read each other's code early.** Reading the code line by line in Stage 5 found F21, which the tests had missed.
5. **Keep releases as merge commits** and name a second approver for release pull requests, so a release never waits on one person.

---

## 3. Team Retrospective

The team retrospective follows Holberton's three questions. Each lesson is tied to a real event, with its date and the pull request or document where the evidence is.

### 3.1 What worked well as a team?

| When | What happened | Evidence | What we keep |
| --- | --- | --- | --- |
| By 14 Oct | All three members agreed the data contract (topics, payloads, MAC format) before building | Card S1-01, [Stage 4, Section 1.1](stage-4-report.md#11-sprint-1-plan-11---25-october) | Agree the interface first |
| 21 - 26 Oct | The mentor did not accept a database set up by hand on Railway. The schema moved to Prisma migrations in the repository within a week | #13, #15 (21 Oct), #25 (26 Oct) | Act on feedback in the same week |
| 24 Oct | First end-to-end test: the same reading in the Serial Monitor, the database and the dashboard | Card S1-16 | A small working path early |
| 8 Nov | Tests run in GitHub Actions on every pull request, not on one laptop | #49 | CI before more features |
| Every PR | One member reviews and approves another member's pull request; the QA reviewer of a task is a member who did not build it | [Stage 4, Section 2.1](stage-4-report.md#21-how-work-moved) | Review by someone else |
| 11 Nov | Real device test on production: buzzer and LED, alert opened and closed, both emails received | [Stage 4, Section 6.4](stage-4-report.md#64-manual-and-end-to-end-tests-on-production) | Test with the real device, not only the simulator |

### 3.2 What challenges did we face, and how were they resolved?

| When | Challenge | Resolution | Evidence |
| --- | --- | --- | --- |
| 26 Oct - 1 Nov | The frontend on Vercel and the backend on Railway meant two deployments and CORS | The backend now serves the React app: one domain for the site, API and Socket.IO | Card S3-11 |
| 7 Nov | A full bug sweep found 46 issues the board did not show | Every bug became a GitHub issue with area and severity labels, closed only with a link to its fix | [Stage 4, Section 5](stage-4-report.md#5-bug-tracking) |
| 16 Nov | B1: MQTT messages were acknowledged before they were saved, so a database outage could lose readings | Acknowledge only after the save | #71, `backend/tests/mqtt-ack.test.js` |
| 21 Nov | Cards were moved to Done because issues #41 to #44 were closed, but none was fixed in the code | Cards moved back; rule: a closed issue is not a fixed bug, check the code. #42 to #44 were then fixed | #86 |
| 21 - 23 Nov | The mentor's 400-line and 25-line standard arrived at the end of Stage 4 | Characterization tests first, then the split, in two pull requests | #148, #156 |
| 22 - 23 Nov | Two squash-merged releases disconnected the history and the next release showed conflicts in identical files | History repaired with no file change; releases use merge commits | #157, #160, #165 |
| 23 Nov | B5 was stopping ingestion for every device, not just one reading | Out-of-range optional fields are stored as empty | #158 |
| 30 Nov | Feedback on the landing page: it must use the app's colours | Rebuilt on the app's own colour tokens and moved to the app's domain | #168 |

### 3.3 How can we improve collaboration in the future?

| What we change | Because |
| --- | --- |
| Link pull requests to Trello cards so the board updates itself | The board fell behind the work in Sprint 3 and had to be brought up to date on 21 November |
| Pair on firmware, or have a second member able to test on the device | 12 of the 13 open bugs are firmware and wait on one person and one device |
| Name a backup approver for releases | Protected `main` needs one approval from another member, and a release waited on it |
| Set the coding standards and lint limits in the first meeting | The size standard came late and cost two large pull requests |
| Hold one code-reading session per sprint | Reading code together found F21 after all tests passed |

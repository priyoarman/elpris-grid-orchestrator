# Elpris Grid Orchestrator — Plan

**Scope:** Denmark only (price zones DK1 and DK2). Mainly one user (the owner); others can request access, and the owner must approve them before they can log in.
**Price source:** Energi Data Service (Energinet).
**Stack:** Frontend in `web/` (Next.js, React, Tailwind CSS, TypeScript). Backend in `api/` (C#, ASP.NET Core, EF Core, PostgreSQL).
**Order:** Frontend first, using realistic fake data. Then the backend, which replaces the fake data one piece at a time.

Each step = one small commit. Tick the box when it's committed.

---

## Part 1 — Frontend

### Stage A: Clean up and set up
- [x] 1. Move the Next.js app into `web/` — `chore: move Next.js app into web/`
- [ ] 2. Remove Prisma, node-cron, nodemon and the empty ingest route — `chore: remove Prisma and cron, backend moves to .NET`
- [ ] 3. Replace the starter page with an empty app shell — `chore: replace starter page with app shell`
- [ ] 4. Add Prettier plus `format` and `typecheck` scripts — `chore: add prettier and typecheck scripts`
- [ ] 5. Design tokens (colours, fonts, spacing) with light and dark mode — `feat(web): add design tokens and theme`
- [ ] 6. Header, navigation and empty pages (Dashboard, Prices, Devices, Schedule, Settings) — `feat(web): add layout and navigation`

### Stage B: Data foundations (fake data)
- [ ] 7. Add Vitest (test runner) — `chore(web): add vitest`
- [ ] 8. Copenhagen time and DKK / øre-per-kWh formatting helpers — `feat(web): add time and currency helpers`
- [ ] 9. Data shapes: PricePoint, Zone, Tariff, Device, Schedule — `feat(web): add domain types and schemas`
- [ ] 10. Fake 15-minute DK1/DK2 spot prices — `feat(web): add mock spot prices`
- [ ] 11. Fake grid tariffs, taxes and VAT (with the 17–21 peak) — `feat(web): add mock tariffs and taxes`
- [ ] 12. API client with a fake/real data switch — `feat(web): add api client with mock mode`
- [ ] 13. User settings (zone, grid company, VAT), remembered in the browser — `feat(web): add user settings`

### Stage C: Screens
- [ ] 14. Settings page — `feat(web): settings page`
- [ ] 15. Dashboard: "price right now" card — `feat(web): current price card`
- [ ] 16. Dashboard: price chart for today and tomorrow — `feat(web): price chart`
- [ ] 17. Spot vs total price toggle and breakdown — `feat(web): spot vs total price`
- [ ] 18. Cheapest and most expensive time windows — `feat(web): cheapest and priciest windows`
- [ ] 19. Prices page: history with a date picker — `feat(web): price history page`
- [ ] 20. Devices page: add, edit and delete devices — `feat(web): devices page`
- [ ] 21. Schedule page: when each device runs, on the price curve — `feat(web): schedule view`
- [ ] 22. Estimated savings — `feat(web): savings estimate`

### Stage D: Polish
- [ ] 23. Loading, empty and error states — `feat(web): loading and error states`
- [ ] 24. Mobile layout and accessibility — `feat(web): responsive and a11y pass`
- [ ] 25. Playwright end-to-end smoke test — `test(web): add playwright smoke test`

---

## Part 2 — Backend (C# / .NET)

- [ ] 26. Create the .NET solution in `api/` with a health check — `feat(api): scaffold ASP.NET Core solution`
- [ ] 27. Postgres via docker-compose — `chore: add postgres via docker-compose`
- [ ] 28. EF Core and the price table — `feat(api): add EF Core and price table`
- [ ] 29. Energi Data Service client (DK1/DK2 day-ahead prices) — `feat(api): energi data service client`
- [ ] 30. Daily background job that fetches prices — `feat(api): scheduled price ingestion`
- [ ] 31. `GET /prices` endpoint and OpenAPI docs — `feat(api): prices endpoint`
- [ ] 32. Generate frontend types from the API; switch prices to real data — `feat(web): use real prices from api`
- [ ] 33. Grid tariffs and taxes from the API — `feat(api): tariffs ingestion and endpoint`
- [ ] 34. Devices endpoints; switch Devices to real data — `feat(api): devices crud`
- [ ] 35. Scheduler that picks the cheapest slots per device — `feat(api): load scheduling optimizer`
- [ ] 36. Schedule endpoint; switch Schedule to real data — `feat(api): schedule endpoint`
---

## Part 3 — Login with owner approval

Nobody gets into the app without logging in. Anyone can ask for access, but they wait until the owner approves them. The owner can also reject or remove someone later.

### Backend
- [ ] 37. Users table with a status (pending / approved / rejected) and an admin role; the owner is created as the first admin — `feat(api): users with approval status`
- [ ] 38. "Request access" endpoint: creates a user that is *pending* — `feat(api): access requests`
- [ ] 39. Login endpoint with secure session cookies; only *approved* users get in; passwords hashed, repeated failed attempts slowed down — `feat(api): login for approved users`
- [ ] 40. Admin endpoints: list pending requests, approve, reject, remove access — `feat(api): admin approval endpoints`
- [ ] 41. Email the owner when someone requests access — `feat(api): notify admin of access requests`
- [ ] 42. Lock every other API endpoint behind login — `feat(api): require login on all endpoints`

### Frontend
- [ ] 43. Login and "request access" pages — `feat(web): login and request access pages`
- [ ] 44. "Waiting for approval" page — `feat(web): pending approval page`
- [ ] 45. Protect every page: not logged in → sent to login — `feat(web): protect pages behind login`
- [ ] 46. Admin page where the owner approves or rejects requests — `feat(web): admin approvals page`
- [ ] 47. Log out and show who is logged in — `feat(web): logout and current user`

---

## Part 4 — Ship it

- [ ] 48. Docker packaging and CI — `chore: dockerfiles and CI`

---

## Open questions
- "Yes, almost" on device scheduling: what differs from "run EV / heat pump / battery in the cheapest hours"? Affects steps 20–22 and 35.
- Login method (decide before step 37): email + password, sign in with Microsoft/Google, or MitID? MitID needs a paid agreement with a MitID broker and is aimed at businesses. Email + password with owner approval is the simplest place to start, and the others can be added later.

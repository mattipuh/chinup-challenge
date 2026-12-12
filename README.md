# Chin-up Challenge

Offline mobile web app (PWA) for tracking a chin-up goal. Data stays on your phone (localStorage).

## Put it on your phone
1. Create a GitHub repo and push this folder to it.
2. Repo → Settings → Pages → Deploy from branch → `main` / root.
3. Open `https://<your-user>.github.io/<repo>/` on your phone.
   - iPhone (Safari): Share → Add to Home Screen.
   - Android (Chrome): menu → Install app.
4. First launch: confirm the goal, then choose to start with the 48 imported days from the spreadsheet or start empty.

## Your data
- Stored only on the phone and marked persistent (`navigator.storage.persist()`), so the browser won't evict it on its own.
- "Clear website data" or uninstalling erases it. Use Goal → Export for a backup file, and Import to restore.

## Develop
`node test.js` runs the pace-maths tests. Serve the folder with any static server (e.g. `python3 -m http.server`).

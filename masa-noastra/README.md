# Masa Noastră — demo

A menu planner that runs entirely in the browser: menus for 1–60 days, nutrition per
portion, estimated cost, a shopping list grouped by shop aisle, "cook from what I have",
your own recipes, and recipe import from a book file (EPUB, MOBI, TXT, HTML).

**Open it:** https://blostgirl.github.io/project-demos/masa-noastra/

## What this demo is

- About half of the recipe set of the full version (2,036 of 4,042). Everything else is
  the same: all menu modes (standard, Mediterranean, low-calorie, mixed), the year
  calendar, weekend batch cooking, the people-per-meal settings, themes, and the import.
- No personal data of any kind: no names, no accounts, no household details. The wording
  that described one particular family in the private version has been removed.
- Nothing is sent anywhere. Menus, ticks, pantry and any recipe you add stay in your own
  browser's storage, and a book you import is read locally — it is never uploaded.
- Works offline after the first visit and can be installed from the browser menu
  ("Install app" / "Add to Home screen").

## Files

| File | What it is |
|---|---|
| `index.html` | the whole app, with the recipe data inside |
| `sw.js` | offline support |
| `manifest.webmanifest`, `icon*` | installing it as an app |
| `recipes.csv` | the demo's recipes as a spreadsheet |

Nutrition comes from standard food-composition tables for raw ingredients and prices are
rough 2026 Romanian supermarket prices — both are estimates, not medical or budgeting
advice.

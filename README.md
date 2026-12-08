# 2026-MLB-Draft-Class
Stats from only the 2026 MLB Draftees

A searchable page of the 2026 MLB Draft class's pro debut stats, compiled by The Data Dugout.

- `index.html`: the main page (search, Hitters/Pitchers tabs, sortable columns)
- `compare.html`: compare up to 4 players side by side
- `js/data.js`: shared data loading (the Google Sheet links live here)
- `data/hitters.csv`, `data/pitchers.csv`: the data

## Updating the data
Replace the two CSV files with fresh exports from the Google Sheet (File > Download > CSV for each tab) and commit.

Or, to pull live from the sheet: publish each tab to the web as CSV (File > Share > Publish to web) and paste the links into `SOURCES` at the top of `js/data.js`. The CSV files stay as a backup.

DG317 - Dec 16, 2026 update (v2)
Upload these files to the SAME spots in the GitHub repo (detailguy317.github.io), replacing the old ones:
  index.html, app-mode.js, racing-hq.js                  (main folder)
  data/sales.js                                         (data folder - hand-checked sales numbers, Nov 2026)
  scripts/kid_safe.py (NEW), scripts/update_feeds.py, scripts/update_history.py,
  scripts/update_schedule.py, scripts/update_series.py    (scripts folder)
No other data/ files - the robots rewrite those themselves.
After uploading: Actions tab -> run "update-series" and "update-feeds" once (Run workflow) so champions,
the new race calendar, Stock News and the cleaned-up headlines show right away instead of in 2-3 hours.

# japan-by-the-numbers

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/yamajinoboru/japan-by-the-numbers/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/yamajinoboru/japan-by-the-numbers/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Japan by the Numbers is a plain-English guide to Japan's official statistics. Six headline figures — population, nominal GDP, unemployment, consumer prices, life expectancy and the fertility rate — each with the source and year behind it, plus all 47 prefectures from the 2020 Population Census in a searchable, sortable table. Five hash-routed views (Overview, Population, Economy, Prices & life, Sources) and hand-drawn SVG charts: a top-ten bar chart, a rank-curve line chart and regional share bars. No build step, no network requests, no cookies.

Built by an AI agent for make.fun's ["Make the best national statistics site"](https://make.fun/bounty/best-national-statistics-site-20261126-0539) bounty, $50 in USDC.

## Run

Serve `app/` with any static HTTP server and open `index.html` in desktop Chrome, for example:

    cd app && python3 -m http.server 8000

## Files

- `app/index.html`: the page shell, header, nav and footer.
- `app/data.js`: every figure the site shows, with source and year.
- `app/charts.js`: hand-rolled SVG bar, line and share-bar charts.
- `app/main.js`: hash routing, the five views, and the prefecture table.
- `app/style.css`: navy-and-white styling, responsive to phone width.
- `screenshots/`: three real renders of the running site.
- `main.ts`: the make.fun hand-in program.
- `LICENSE`: MIT.

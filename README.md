### Project Overview 

This project implements a page verification system that determines whether a user has landed on the correct page or page state based on URL structure, live DOM content, or offline HTML snapshots.
The goal is to simulate real-world automation and validation scenarios where:

1. URLs may vary in encoding or order
2. DOM structures may change or partially load
3. Network access may fail
4. Offline snapshots must still be verified reliably

### Tech Stack 

1. Node.js — Runtime environment
2. JavaScript (ES6) — Core language
3. Playwright — Browser automation for live DOM verification
4. Cheerio — Server-side DOM parsing for snapshots
5. Readline — CLI user input
6. FS (File System) — Snapshot file handling




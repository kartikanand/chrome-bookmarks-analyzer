# Bookmark Stats

**Live site: https://kartikanand.github.io/chrome-bookmarks-analyzer/**

See which websites you bookmark the most: your top sites as hanging ribbons, an index of every site,
pages you saved twice, and links still on plain `http`. Everything is counted in your browser.

Plain HTML, CSS and JavaScript. No dependencies and no build step.

## Use it on the web

```sh
npm start   # http://localhost:8000
```

Paste links, open a Chrome bookmarks export, or try the sample.

## Use it as an extension

Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick the `app/`
folder. The toolbar button opens the same page, filled with your bookmarks. Needs Chrome 126 or newer.

## Layout

| Path | Role |
| --- | --- |
| `app/js/sources/` | Where URLs come from: the browser's bookmarks, pasted text, or a file |
| `app/js/analyze.js` | Turns a list of `{ url, title }` into a report |
| `app/js/view.js` | Draws the report; knows nothing about extensions |
| `app/background.js` | Opens the page when the toolbar button is clicked |

## Privacy and security

- The only permission is `bookmarks`, and it is only read.
- A content security policy blocks remote code, inline script and all network requests from scripts.
- Nothing is stored. Closing the tab forgets everything.

## Tests

```sh
npm test
```

## Publishing the website

`.github/workflows/site.yml` tests every pull request and publishes `app/` to GitHub Pages from
`main`.

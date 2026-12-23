// Wiring: pick a source, analyze, hand the report to the view.

import { analyze } from './analyze.js';
import { canReadBookmarks, fromBrowser } from './sources/extension.js';
import { fromFile } from './sources/file.js';
import { fromText } from './sources/text.js';
import { SAMPLE } from './sample.js';
import { hide, setupView, show } from './view.js';

const $ = (selector) => document.querySelector(selector);

async function load(source) {
  const status = $('#status');
  status.textContent = '';
  try {
    const report = analyze(await source());
    if (!report.total) {
      hide();
      status.textContent = 'No web addresses found there. Try links like example.com/page.';
      return;
    }
    show(report);
    if (source !== fromBrowser) $('#results').scrollIntoView();
  } catch (error) {
    hide();
    status.textContent = error.message;
  }
}

function start() {
  setupView();

  $('#paste').addEventListener('submit', (event) => {
    event.preventDefault();
    load(() => fromText($('#urls').value));
  });

  $('#sample').addEventListener('click', () => {
    $('#urls').value = SAMPLE.trim();
    load(() => fromText(SAMPLE));
  });

  $('#file').addEventListener('change', ({ target }) => {
    const [file] = target.files;
    if (file) load(() => fromFile(file));
    target.value = '';
  });

  // Dropping a file anywhere reads it instead of navigating to it.
  const hasFile = (event) => event.dataTransfer.types.includes('Files');
  document.addEventListener('dragover', (event) => {
    if (hasFile(event)) event.preventDefault();
  });
  document.addEventListener('drop', (event) => {
    if (!hasFile(event)) return;
    event.preventDefault();
    const [file] = event.dataTransfer.files;
    if (file) load(() => fromFile(file));
  });

  if (canReadBookmarks()) {
    $('#browser').hidden = false;
    // Your own bookmarks come first here; pasting moves below the results.
    $('main').append($('#paste'));
    $('#reload').addEventListener('click', () => load(fromBrowser));
    load(fromBrowser);
  }
}

// GitHub Pages cannot send frame-ancestors, so refuse to run inside a frame.
if (window.top === window.self) start();
else document.body.replaceChildren('Open Bookmark Stats in its own tab.');

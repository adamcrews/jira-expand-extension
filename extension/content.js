let settings; // unset until storage answers, so nothing is clicked before we know what is enabled

// Each button is handled once, so a section the user collapses again stays collapsed.
const seen = new WeakSet();

// Jira draws these buttons before it attaches their click handlers, so an early click
// is silently lost. Keep clicking until the section is no longer collapsed (the selector
// stops matching), then leave the button alone. Gives up after 30 seconds.
async function press(button, selector) {
  for (let tries = 0; tries < 60; tries++) {
    if (!button.isConnected || !button.matches(selector)) return;
    if (!button.disabled) button.click(); // disabled while a list is loading its rows
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

function expand() {
  if (!settings) return;
  for (const { key, selector } of TARGETS) {
    if (settings[key] === false) continue; // every target is on unless switched off
    for (const button of document.querySelectorAll(selector)) {
      if (seen.has(button)) continue;
      seen.add(button);
      press(button, selector);
    }
  }
}

function load() {
  chrome.storage.sync.get(null, (saved) => {
    settings = saved;
    expand();
  });
}

chrome.storage.onChanged.addListener(load);
// Jira loads and swaps tickets without a page reload, so watch for new buttons.
new MutationObserver(expand).observe(document.documentElement, { childList: true, subtree: true });
load();

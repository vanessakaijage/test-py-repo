let blockedPatterns = [];
let isBlockingEnabled = true;

browser.storage.local.get("blockingEnabled").then(r => {
  if (r.blockingEnabled !== undefined) {
    isBlockingEnabled = r.blockingEnabled;
  }
});

Promise.all([
  fetch(browser.runtime.getURL("filters/easylist.txt")).then(r => r.text()),
  fetch(browser.runtime.getURL("filters/easyprivacy.txt")).then(r => r.text()),
  fetch(browser.runtime.getURL("filters/peterlowe.txt")).then(r => r.text()),
  fetch(browser.runtime.getURL("filters/easylist-cookie.txt")).then(r => r.text()),
  fetch(browser.runtime.getURL("filters/fanboy-annoyance.txt")).then(r => r.text()),
  fetch(browser.runtime.getURL("filters/fanboy-social.txt")).then(r => r.text())
]).then(results => {
  blockedPatterns = results.flatMap(parseFilters);
  console.log("Total rules loaded:", blockedPatterns.length);
});

function parseFilters(text) {
  return text
    .split("\n")
    .filter(line =>
      line &&
      !line.startsWith("!") &&
      !line.startsWith("@@") &&
      !line.includes("##")   // cosmetic filters ignored
    )
    .map(rule => rule.trim());
}

browser.runtime.onMessage.addListener((message) => {
  if (message.type === "TOGGLE_BLOCKING") {
    isBlockingEnabled = message.enabled;
    browser.storage.local.set({ blockingEnabled: isBlockingEnabled });
  }
});

browser.webRequest.onBeforeRequest.addListener(
  function (details) {
    if (!isBlockingEnabled) return;

    for (let rule of blockedPatterns) {
      const cleanRule = rule.replace("||", "");
      if (details.url.includes(cleanRule)) {
        return { cancel: true };
      }
    }
  },
  { urls: ["<all_urls>"] },
  ["blocking"]
);

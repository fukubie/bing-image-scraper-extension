chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "START_SCRAPE") {
    chrome.tabs.create(
      { url: "https://www.bing.com/images/search?q=" + encodeURIComponent(msg.query) },
      (tab) => {
        setTimeout(() => {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
          });
        }, 2000);
      }
    );
  }
});

let scraping = false;
let collected = new Set();
let interval = null;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "START") start();
  if (msg.type === "STOP") stop();
});

function start() {
  if (scraping) return;
  scraping = true;

  interval = setInterval(() => {
    document.querySelectorAll("a.iusc").forEach(a => {
      try {
        const data = JSON.parse(a.getAttribute("m"));
        if (data?.murl) collected.add(data.murl);
      } catch {}
    });

    window.scrollBy(0, 1200);

    chrome.runtime.sendMessage({
      type: "DATA",
      urls: Array.from(collected)
    });
  }, 1000);
}

function stop() {
  scraping = false;
  clearInterval(interval);
}

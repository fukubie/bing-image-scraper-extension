let scraping = false;
let intervalId = null;

const output = document.getElementById("output");

document.getElementById("start").onclick = async () => {
  if (scraping) return;
  scraping = true;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const filters = {
    resolution: document.getElementById("resolution").value,
    excludeStock: document.getElementById("excludeStock").checked
  };

  intervalId = setInterval(() => {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [filters],
      func: scrapeImages
    }, res => {
      if (!res || !res[0]) return;
      const existing = new Set(output.value.split("\n"));
      res[0].result.forEach(url => existing.add(url));
      output.value = [...existing].join("\n");
    });
  }, 1200);
};

document.getElementById("stop").onclick = () => {
  scraping = false;
  clearInterval(intervalId);
};

document.getElementById("copy").onclick = () => {
  navigator.clipboard.writeText(output.value);
  alert("Copied!");
};

// -------- PAGE CONTEXT FUNCTION --------
function scrapeImages(filters) {
  const results = new Set();

  document.querySelectorAll("a.iusc").forEach(a => {
    try {
      const data = JSON.parse(a.getAttribute("m"));
      if (!data || !data.murl) return;

      // Resolution filter
      if (filters.resolution === "large" && data.w < 800) return;
      if (filters.resolution === "small" && data.w >= 800) return;
      if (filters.resolution === "transparent" && !data.turl?.includes("png")) return;

      // Exclude stock sites
      if (filters.excludeStock) {
        if (/shutterstock|getty|istock|depositphotos/i.test(data.murl)) return;
      }

      results.add(data.murl);
    } catch {}
  });

  window.scrollBy(0, 1400);
  return Array.from(results);
}

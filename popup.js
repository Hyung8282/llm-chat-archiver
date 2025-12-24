const extractButton = document.getElementById("extract");
const statusNode = document.getElementById("status");
const outputNode = document.getElementById("output");

const setStatus = (message) => {
  statusNode.textContent = message;
};

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== "extraction") {
    return;
  }

  setStatus("Extraction complete.");
  outputNode.textContent = JSON.stringify(message.payload, null, 2);
});

extractButton.addEventListener("click", async () => {
  outputNode.textContent = "";
  setStatus("Injecting extractor...");

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  if (!tab?.id) {
    setStatus("No active tab detected.");
    return;
  }

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["contentScript.js"]
  });

  setStatus("Running extraction...");
});

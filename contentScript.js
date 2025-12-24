const viewport = {
  height: window.innerHeight,
  width: window.innerWidth
};

const isElementVisible = (element) => {
  if (!(element instanceof Element)) {
    return false;
  }

  const style = window.getComputedStyle(element);
  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.opacity === "0"
  ) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return false;
  }

  return (
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < viewport.height &&
    rect.left < viewport.width
  );
};

const getVisibleText = (root) => {
  if (!root) {
    return "";
  }

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (!parent || !node.nodeValue?.trim()) {
          return NodeFilter.FILTER_REJECT;
        }

        return isElementVisible(parent)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      }
    }
  );

  const parts = [];
  while (walker.nextNode()) {
    parts.push(walker.currentNode.nodeValue.trim());
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
};

const dispatchExtractor = async () => {
  const hostname = window.location.hostname;
  const extractorMap = new Map([
    ["chat.openai.com", "extractors/chatgpt.js"],
    ["chatgpt.com", "extractors/chatgpt.js"]
  ]);

  const modulePath = extractorMap.get(hostname);
  if (modulePath) {
    const extractorModule = await import(chrome.runtime.getURL(modulePath));
    return extractorModule;
  }

  return {
    extract: () => {
      const text = getVisibleText(document.body);
      return {
        platform: hostname,
        messages: text ? [{ role: "unknown", text }] : []
      };
    }
  };
};

(async () => {
  try {
    const extractor = await dispatchExtractor();
    const payload = await extractor.extract({
      getVisibleText,
      isElementVisible
    });

    chrome.runtime.sendMessage({
      type: "extraction",
      payload
    });
  } catch (error) {
    chrome.runtime.sendMessage({
      type: "extraction",
      payload: {
        error: error?.message ?? String(error)
      }
    });
  }
})();

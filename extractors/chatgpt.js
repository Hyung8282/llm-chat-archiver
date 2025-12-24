const getMessageNodes = () =>
  Array.from(document.querySelectorAll("[data-message-author-role]"));

const getRole = (node) => node.getAttribute("data-message-author-role") || "unknown";

export const extract = ({ getVisibleText, isElementVisible }) => {
  const messages = getMessageNodes()
    .filter((node) => isElementVisible(node))
    .map((node) => ({
      role: getRole(node),
      text: getVisibleText(node)
    }))
    .filter((message) => message.text.length > 0);

  return {
    platform: "chatgpt",
    extractedAt: new Date().toISOString(),
    messages
  };
};

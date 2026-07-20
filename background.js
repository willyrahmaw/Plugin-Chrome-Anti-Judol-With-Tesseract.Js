chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message || message.type !== "CLOSE_CURRENT_TAB") return;
  if (!sender.tab?.id) return;

  chrome.tabs.remove(sender.tab.id, () => {
    // Abaikan error saat tab sudah tertutup atau tidak bisa ditutup.
    void chrome.runtime.lastError;
  });
});

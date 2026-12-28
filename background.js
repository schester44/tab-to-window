const COMMAND = "open-in-new-window";

async function openCurrentTabInNewWindow() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const { mode = "move" } = await browser.storage.local.get("mode");

  if (mode === "copy") {
    await browser.windows.create({ url: tab.url, incognito: tab.incognito });
    return;
  }

  try {
    await browser.windows.create({ tabId: tab.id });
  } catch (err) {
    // Some tabs (e.g. pinned) can't be moved; fall back to opening the URL.
    console.warn("Could not move tab, opening a copy instead:", err);
    await browser.windows.create({ url: tab.url, incognito: tab.incognito });
  }
}

browser.commands.onCommand.addListener((command) => {
  if (command === COMMAND) openCurrentTabInNewWindow();
});

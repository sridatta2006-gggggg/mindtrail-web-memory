
const saveButton = document.getElementById("saveButton");
const statusText = document.getElementById("status");

saveButton.addEventListener("click", async () => {
  statusText.textContent = "Capturing page...";
  saveButton.disabled = true;

  try {
    // Get the currently active Chrome tab
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.id || !tab.url ||
        !/^https?:/.test(tab.url)) {
      throw new Error("This page cannot be saved.");
    }

    // Capture visible text from the webpage
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        title: document.title,
        url: window.location.href,
        text: document.body.innerText.slice(0, 10000)
      })
    });

    const page = results[0].result;

    // Read existing memories
    const stored = await chrome.storage.local.get("mindtrail-pages");
    const pages = stored["mindtrail-pages"] || [];

    // Update an existing URL instead of creating a duplicate
    const existingIndex = pages.findIndex(
      item => item.url === page.url
    );

    const newMemory = {
      id: existingIndex >= 0
        ? pages[existingIndex].id
        : Date.now(),
      title: page.title,
      url: page.url,
      description: page.text,
      category: "Other",
      date: new Date().toLocaleString(),
      icon: "🌐",
      favorite: existingIndex >= 0
        ? Boolean(pages[existingIndex].favorite)
        : false
    };

    if (existingIndex >= 0) {
      pages[existingIndex] = newMemory;
    } else {
      pages.unshift(newMemory);
    }

    await chrome.storage.local.set({
      "mindtrail-pages": pages
    });

    statusText.textContent =
      existingIndex >= 0
        ? "✓ Existing memory updated!"
        : "✓ Page saved successfully!";

  } catch (error) {
    console.error(error);
    statusText.textContent =
      error.message || "Unable to save this page.";
  } finally {
    saveButton.disabled = false;
  }
});

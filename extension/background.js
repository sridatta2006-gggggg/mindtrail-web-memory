
chrome.runtime.onMessageExternal.addListener(
  (message, sender, sendResponse) => {

    // Allow only your React dashboard
    if (!sender.url) return false;

    let senderOrigin;

    try {
      senderOrigin = new URL(sender.url).origin;
    } catch {
      return false;
    }

    if (senderOrigin !== "http://localhost:5173") {
      return false;
    }

    // Get saved memories
    if (message.type === "GET_MEMORIES") {
      chrome.storage.local.get("mindtrail-pages")
        .then((result) => {
          sendResponse({
            success: true,
            pages: result["mindtrail-pages"] || []
          });
        })
        .catch((error) => {
          sendResponse({
            success: false,
            error: error.message,
            pages: []
          });
        });

      return true;
    }

    // Save memories received from React
    if (message.type === "SAVE_MEMORIES") {

      if (!Array.isArray(message.pages)) {
        sendResponse({
          success: false,
          error: "Invalid memories data"
        });
        return false;
      }

      chrome.storage.local.set({
        "mindtrail-pages": message.pages
      })
        .then(() => {
          sendResponse({
            success: true
          });
        })
        .catch((error) => {
          sendResponse({
            success: false,
            error: error.message
          });
        });

      return true;
    }

    return false;
  }
);

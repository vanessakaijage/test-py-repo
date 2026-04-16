const toggle = document.getElementById("toggle");
const status = document.getElementById("status");

// Load saved state
browser.storage.local.get("blockingEnabled").then(result => {
  const enabled = result.blockingEnabled !== false;
  toggle.checked = enabled;
  updateStatus(enabled);
});

// Handle toggle change
toggle.addEventListener("change", () => {
  const enabled = toggle.checked;

  browser.runtime.sendMessage({
    type: "TOGGLE_BLOCKING",
    enabled: enabled
  });

  updateStatus(enabled);
});

function updateStatus(enabled) {
  status.textContent = enabled
    ? "Blocking is ON"
    : "Blocking is OFF";
}

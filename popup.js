const STORAGE_KEY_ENABLED = "protectionEnabled";
const STORAGE_KEY_MODE = "detectionMode";
const STORAGE_KEY_ACTION = "blockAction";
const STORAGE_KEY_WHITELIST = "whitelistDomains";

const toggle = document.getElementById("toggle");
const modeSelect = document.getElementById("mode");
const actionSelect = document.getElementById("action");
const whitelistInput = document.getElementById("whitelist");
const statusText = document.getElementById("status");
const STATUS_CLASSES = ["status--on", "status--off", "status--error"];
let whitelistSaveTimer = null;

function setStatusClass(nextClass) {
  statusText.classList.remove(...STATUS_CLASSES);
  if (nextClass) statusText.classList.add(nextClass);
}

function renderStatus(enabled) {
  statusText.textContent = enabled ? "Status: Proteksi aktif" : "Status: Proteksi nonaktif";
  setStatusClass(enabled ? "status--on" : "status--off");
}

function normalizeWhitelist(rawText) {
  const unique = new Set();
  rawText
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter(Boolean)
    .forEach((domain) => unique.add(domain));
  return Array.from(unique);
}

async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get({
      [STORAGE_KEY_ENABLED]: true,
      [STORAGE_KEY_MODE]: "balanced",
      [STORAGE_KEY_ACTION]: "close",
      [STORAGE_KEY_WHITELIST]: []
    });
    const enabled = Boolean(result[STORAGE_KEY_ENABLED]);
    toggle.checked = enabled;
    modeSelect.value = result[STORAGE_KEY_MODE];
    actionSelect.value = result[STORAGE_KEY_ACTION];
    whitelistInput.value = Array.isArray(result[STORAGE_KEY_WHITELIST])
      ? result[STORAGE_KEY_WHITELIST].join("\n")
      : "";
    renderStatus(enabled);
  } catch (err) {
    statusText.textContent = "Gagal memuat pengaturan.";
    setStatusClass("status--error");
    console.error("Gagal load setting popup:", err);
  }
}

toggle.addEventListener("change", async () => {
  const enabled = toggle.checked;
  try {
    await chrome.storage.sync.set({ [STORAGE_KEY_ENABLED]: enabled });
    renderStatus(enabled);
  } catch (err) {
    statusText.textContent = "Gagal menyimpan pengaturan.";
    setStatusClass("status--error");
    console.error("Gagal simpan setting popup:", err);
  }
});

modeSelect.addEventListener("change", async () => {
  try {
    await chrome.storage.sync.set({ [STORAGE_KEY_MODE]: modeSelect.value });
  } catch (err) {
    statusText.textContent = "Gagal menyimpan mode.";
    setStatusClass("status--error");
    console.error("Gagal simpan mode:", err);
  }
});

actionSelect.addEventListener("change", async () => {
  try {
    await chrome.storage.sync.set({ [STORAGE_KEY_ACTION]: actionSelect.value });
  } catch (err) {
    statusText.textContent = "Gagal menyimpan aksi.";
    setStatusClass("status--error");
    console.error("Gagal simpan aksi:", err);
  }
});

whitelistInput.addEventListener("input", () => {
  if (whitelistSaveTimer) clearTimeout(whitelistSaveTimer);
  whitelistSaveTimer = setTimeout(async () => {
    try {
      const domains = normalizeWhitelist(whitelistInput.value);
      await chrome.storage.sync.set({ [STORAGE_KEY_WHITELIST]: domains });
    } catch (err) {
      statusText.textContent = "Gagal menyimpan whitelist.";
      setStatusClass("status--error");
      console.error("Gagal simpan whitelist:", err);
    }
  }, 350);
});

void loadSettings();

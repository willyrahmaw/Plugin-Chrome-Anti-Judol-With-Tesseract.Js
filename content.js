const KATA_TERLARANG = Array.isArray(globalThis.TERLARANG) ? globalThis.TERLARANG : [];

const MIN_IMAGE_SIZE = 80;
const OCR_MIN_CONFIDENCE = 35;
const MAX_QUEUE_SIZE = 20;
const STORAGE_KEY_ENABLED = "protectionEnabled";
const STORAGE_KEY_MODE = "detectionMode";
const STORAGE_KEY_ACTION = "blockAction";
const STORAGE_KEY_WHITELIST = "whitelistDomains";
const FAST_TEXT_LIMIT = 5000;

let workerPromise = null;
const antrean = [];
let sedangMemproses = false;
let sudahDialihkan = false;
let proteksiAktif = true;
let modeDeteksi = "balanced";
let aksiBlokir = "close";
let whitelistDomains = [];
const gagalFetchImage = new Set();

function normalisasi(teks) {
  return teks.toLowerCase().replace(/\s+/g, " ").trim();
}

function isUrlTidakDidukung(src) {
  if (!src) return true;
  const lower = src.toLowerCase();
  return (
    lower.startsWith("data:") ||
    lower.startsWith("blob:") ||
    lower.startsWith("chrome:") ||
    lower.startsWith("chrome-extension:") ||
    lower.startsWith("about:")
  );
}

function perluDipindai(imgElement) {
  if (!imgElement || imgElement.dataset.scanned === "true") return false;
  if (!(imgElement instanceof HTMLImageElement)) return false;
  const src = imgElement.currentSrc || imgElement.src;
  if (!src || isUrlTidakDidukung(src)) return false;
  if (gagalFetchImage.has(src)) return false;

  const w = imgElement.naturalWidth || imgElement.width;
  const h = imgElement.naturalHeight || imgElement.height;
  return w >= MIN_IMAGE_SIZE && h >= MIN_IMAGE_SIZE;
}

async function getWorker() {
  if (!workerPromise) {
    workerPromise = Tesseract.createWorker("ind+eng");
  }
  return workerPromise;
}

function tandaiDiblokir(el) {
  el.style.filter = "blur(50px) grayscale(100%)";
  el.style.pointerEvents = "none";
  el.title = "Konten ini diblokir karena terdeteksi judi.";
}

function normalisasiDomain(input) {
  return String(input || "").toLowerCase().replace(/^www\./, "").trim();
}

function domainDiWhitelist(hostname) {
  const host = normalisasiDomain(hostname);
  if (!host || whitelistDomains.length === 0) return false;
  return whitelistDomains.some((domain) => {
    const entry = normalisasiDomain(domain);
    return host === entry || host.endsWith(`.${entry}`);
  });
}

function lakukanAksiBlokir() {
  if (aksiBlokir === "redirect") {
    blokirHalaman();
    return;
  }
  cobaTutupTab();
}

function cobaTutupTab() {
  try {
    chrome.runtime.sendMessage({ type: "CLOSE_CURRENT_TAB" }, () => {
      // Fallback bila tab tidak tertutup (mis. konteks khusus yang tidak punya tab id).
      if (chrome.runtime.lastError && !sudahDialihkan) {
        blokirHalaman();
      }
    });
  } catch {
    if (!sudahDialihkan) blokirHalaman();
  }
}

function blokirHalaman() {
  if (sudahDialihkan) return;
  sudahDialihkan = true;
  window.location.href = chrome.runtime.getURL("blocked.html");
}

function deteksiKataTerlarang(text) {
  const teks = normalisasi(text);
  return KATA_TERLARANG.some((kata) => teks.includes(kata));
}

function ambilSampelTeksHalaman() {
  const bagian = [];
  bagian.push(window.location.href || "");
  bagian.push(document.title || "");
  if (modeDeteksi !== "quick") {
    bagian.push(document.body?.innerText?.slice(0, FAST_TEXT_LIMIT) || "");
  }
  return bagian.join(" ").toLowerCase();
}

function cekCepatDanBlokir() {
  if (!proteksiAktif || sudahDialihkan || KATA_TERLARANG.length === 0) return false;
  if (domainDiWhitelist(window.location.hostname)) return false;
  const sampel = ambilSampelTeksHalaman();
  if (deteksiKataTerlarang(sampel)) {
    console.warn("Konten judi terdeteksi dari URL/judul/teks halaman.");
    lakukanAksiBlokir();
    return true;
  }
  return false;
}

function enqueueScan(imgElement) {
  if (!proteksiAktif) return;
  if (!perluDipindai(imgElement)) return;
  imgElement.dataset.scanned = "true";

  if (antrean.length >= MAX_QUEUE_SIZE) return;
  antrean.push(imgElement);
  void prosesAntrean();
}

async function prosesAntrean() {
  if (!proteksiAktif || sedangMemproses || antrean.length === 0 || sudahDialihkan) return;
  if (modeDeteksi !== "strict") return;
  if (domainDiWhitelist(window.location.hostname)) return;
  sedangMemproses = true;

  try {
    const worker = await getWorker();
    while (antrean.length > 0 && !sudahDialihkan) {
      const imgElement = antrean.shift();
      if (!imgElement || !imgElement.isConnected) continue;
      const src = imgElement.currentSrc || imgElement.src;

      try {
        const { data } = await worker.recognize(src);
        const confidence = data?.confidence ?? 0;
        const text = data?.text ?? "";

        if (confidence >= OCR_MIN_CONFIDENCE && deteksiKataTerlarang(text)) {
          console.warn("Konten judi terdeteksi:", { confidence, text });
          tandaiDiblokir(imgElement);
          lakukanAksiBlokir();
          break;
        }
      } catch (err) {
        const message = String(err?.message || "");
        if (message.includes("Failed to fetch")) {
          // URL gambar dari pihak ketiga sering diblokir CORS/hotlink; skip agar tidak spam error.
          gagalFetchImage.add(src);
          continue;
        }
        console.error("Gagal OCR pada gambar:", err);
      }
    }
  } finally {
    sedangMemproses = false;
  }
}

function scanSemuaGambar() {
  if (!proteksiAktif || sudahDialihkan) return;
  if (modeDeteksi !== "strict") return;
  if (domainDiWhitelist(window.location.hostname)) return;
  document.querySelectorAll("img").forEach(enqueueScan);
}

async function muatPengaturanAwal() {
  try {
    const result = await chrome.storage.sync.get({
      [STORAGE_KEY_ENABLED]: true,
      [STORAGE_KEY_MODE]: "balanced",
      [STORAGE_KEY_ACTION]: "close",
      [STORAGE_KEY_WHITELIST]: []
    });
    proteksiAktif = Boolean(result[STORAGE_KEY_ENABLED]);
    modeDeteksi = result[STORAGE_KEY_MODE] || "balanced";
    aksiBlokir = result[STORAGE_KEY_ACTION] || "close";
    whitelistDomains = Array.isArray(result[STORAGE_KEY_WHITELIST])
      ? result[STORAGE_KEY_WHITELIST]
      : [];
  } catch (err) {
    console.error("Gagal memuat pengaturan proteksi:", err);
    proteksiAktif = true;
    modeDeteksi = "balanced";
    aksiBlokir = "close";
    whitelistDomains = [];
  }
}

const observer = new MutationObserver((mutations) => {
  if (cekCepatDanBlokir()) return;

  if (modeDeteksi === "strict") {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLImageElement) {
          enqueueScan(node);
        } else if (node instanceof Element) {
          node.querySelectorAll("img").forEach(enqueueScan);
        }
      }
    }
  }
});

function jalankanProteksi() {
  if (!proteksiAktif || sudahDialihkan) return;
  if (domainDiWhitelist(window.location.hostname)) return;

  if (cekCepatDanBlokir()) return;

  try {
    observer.disconnect();
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  } catch (err) {
    console.error("Gagal memulai MutationObserver:", err);
  }

  if (modeDeteksi === "strict") {
    scanSemuaGambar();
  }
}

function hentikanProteksi() {
  try {
    observer.disconnect();
  } catch (err) {}
  antrean.length = 0;
  sedangMemproses = false;
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "sync") return;

  if (changes[STORAGE_KEY_ENABLED]) {
    proteksiAktif = Boolean(changes[STORAGE_KEY_ENABLED].newValue);
  }
  if (changes[STORAGE_KEY_MODE]) {
    modeDeteksi = changes[STORAGE_KEY_MODE].newValue || "balanced";
  }
  if (changes[STORAGE_KEY_ACTION]) {
    aksiBlokir = changes[STORAGE_KEY_ACTION].newValue || "close";
  }
  if (changes[STORAGE_KEY_WHITELIST]) {
    whitelistDomains = Array.isArray(changes[STORAGE_KEY_WHITELIST].newValue)
      ? changes[STORAGE_KEY_WHITELIST].newValue
      : [];
  }

  if (proteksiAktif) {
    jalankanProteksi();
  } else {
    hentikanProteksi();
  }
});

void (async () => {
  await muatPengaturanAwal();
  if (proteksiAktif) {
    jalankanProteksi();
  }
})();
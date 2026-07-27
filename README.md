# 🛡️ Anti-Judi OCR Scanner Extension

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)
![Tesseract.js](https://img.shields.io/badge/OCR-Tesseract.js-orange.svg)
![Chrome Extension](https://img.shields.io/badge/Browser-Google%20Chrome-green.svg)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20On--Device-success.svg)

**Anti-Judi OCR Scanner** adalah ekstensi Google Chrome modern berbasis **Manifest V3** yang dirancang untuk mendeteksi dan memblokir akses ke situs web atau halaman yang terindikasi mengandung konten perjudian online (*judol*). 

Ekstensi ini bekerja secara cerdas dengan mengombinasikan pemindaian teks cepat (URL, Judul, DOM) dan **Optical Character Recognition (OCR)** berbasis **Tesseract.js** untuk mengenali teks di dalam gambar secara lokal di perangkat pengguna tanpa mengunggah data ke server luar.

---

## 📋 Daftar Isi

- [Tampilan Ekstensi](#-tampilan-ekstensi)
- [Fitur Utama](#-fitur-utama)
- [Mode Deteksi & Aksi Pemblokiran](#-mode-deteksi--aksi-pemblokiran)
- [Cara Kerja & Arsitektur](#-cara-kerja--arsitektur)
- [Struktur Berkas](#-struktur-berkas)
- [Cara Pemasangan (Developer Mode)](#-cara-pemasangan-developer-mode)
- [Panduan Penggunaan](#-panduan-penggunaan)
- [Keamanan & Privasi](#-keamanan--privasi)

---

## 📸 Tampilan Ekstensi

| Popup Pengaturan | Halaman Pemblokiran (`blocked.html`) |
| :---: | :---: |
| ![Popup Pengaturan](images/popup.png) | ![Halaman Pemblokiran](images/blocked.png) |

---

## ✨ Fitur Utama

- 🔍 **Pemindaian Teks & OCR Gambar**: Mendeteksi kata kunci terlarang dari URL, judul halaman (`document.title`), konten teks DOM, hingga tulisan yang tertanam di dalam gambar/banner (*Image OCR*).
- ⚡ **Deteksi Real-time & SPA Ready**: Menggunakan `MutationObserver` untuk memantau perubahan DOM secara dinamis pada aplikasi web modern (Single Page Applications).
- ⚙️ **Mode Proteksi Fleksibel**: Pengguna dapat memilih tingkat ketatnya pemindaian sesuai kebutuhan (Cepat, Seimbang, atau Ketat).
- 🛑 **Aksi Pemblokiran Lengkap**: Pilihan penanganan saat situs judi terdeteksi (Tutup Tab, Mengalihkan ke Halaman Pemblokiran, atau Blur Elemen).
- ⚪ **Whitelist Domain Custom**: Fitur pengecualian untuk domain tertentu agar tidak dipindai oleh ekstensi (misal: situs berita, forum formal, dll).
- 🎯 **Pencegahan False Positive**: Daftar kata kunci terkurasi dengan aturan pencocokan kata berbatas (*word boundary*) untuk mencegah kesalahan pemblokiran pada kata-kata umum (seperti "USB slot" atau domain ".jp").
- 🔒 **100% On-Device & Privasi Terjaga**: Pemindaian teks dan OCR Tesseract (`ind+eng`) berjalan penuh di peramban lokal tanpa mengirimkan telemetri atau gambar ke server luar.

---

## 🎛️ Mode Deteksi & Aksi Pemblokiran

### Mode Deteksi (`detectionMode`)

| Mode | Pemindaian | Penggunaan Memori & CPU | Skenario Penggunaan |
| :--- | :--- | :--- | :--- |
| **Cepat (Quick)** | URL & Judul Halaman (`<title>`) | Minimal | Cocok untuk pemindaian instan tanpa beban performa. |
| **Seimbang (Balanced)** | URL, Judul Halaman, dan sampel Teks Halaman | Sedang *(Rekomendasi)* | Keseimbangan terbaik antara kecepatan dan akurasi. |
| **Ketat (Strict)** | URL, Judul, Teks Halaman, + **OCR Pemindaian Gambar** | Sedang - Tinggi | Proteksi tingkat tinggi untuk mendeteksi banner/spanduk judi bergambar. |

### Aksi Pemblokiran (`blockAction`)

- **Tutup Tab (`close`)**: Tab browser yang terdeteksi mengandung konten judi akan langsung ditutup secara otomatis melalui background service worker.
- **Redirect ke Halaman Pemblokiran (`redirect`)**: Halaman akan dialihkan secara otomatis ke tampilan peringatan lokal `blocked.html`.
- **Blur Elemen (`blur`)**: Menyamarkan judul halaman serta memburamkan (*blur*) gambar dan konten yang terindikasi judi tanpa menutup tab.

---

## 🏗️ Cara Kerja & Arsitektur

```mermaid
flowchart TD
    A[Pengguna Membuka Web] --> B{Domain di Whitelist?}
    B -- Ya --> C[Abaikan / Bebaskan Pemindaian]
    B -- Tidak --> D[Periksa URL & Title Halaman]
    D -- Terindikasi Judi --> E[Jalankan Aksi Pemblokiran]
    D -- Aman --> F{Mode Deteksi?}
    F -- Quick --> G[Selesai Pemindaian]
    F -- Balanced / Strict --> H[Pindai Teks Konten DOM]
    H -- Terindikasi Judi --> E
    H -- Aman & Strict Mode --> I[Filter Gambar >= 80x80px]
    I --> J[Antrean Worker Tesseract OCR]
    J -- Teks Gambar Mengandung Judi --> E
    J -- Aman --> K[Tampilkan Halaman Normal]
```

1. **Inisialisasi**: *Content script* membaca preferensi pengguna dari `chrome.storage.local`.
2. **Pemeriksaan Whitelist**: Jika domain berada dalam daftar whitelist, pemindaian dihentikan.
3. **Deteksi Teks**: Memeriksa URL, judul halaman, dan elemen teks halaman dengan daftar kata kunci `keywords.js`.
4. **Antrean OCR Gambar (Strict Mode)**: Elemen gambar yang memenuhi kriteria ukuran minimum (>= 80x80 pixel) dimasukkan ke dalam antrean kerja `Tesseract.js` lokal (`ind+eng`).
5. **Eksekusi Pemblokiran**: Jika indikasi judi ditemukan, *content script* melakukan pengalihan halaman, pengiriman sinyal penutupan tab ke `background.js`, atau pemburaman elemen.

---

## 📁 Struktur Berkas

```text
.
├── manifest.json         # Manifest Ekstensi Chrome Version 3
├── background.js         # Service Worker untuk aksi tab (e.g. Tutup Tab)
├── content.js            # Content Script utama (DOM scanner, MutationObserver, OCR)
├── keywords.js           # Daftar kata kunci judi yang terkurasi
├── blocked.html          # Halaman peringatan pemblokiran lokal
├── popup.html            # Antarmuka (UI) popup pengaturan ekstensi
├── popup.js              # Logika kontrol UI popup & penyimpanan preferensi
├── tesseract.min.js      # Pustaka OCR Tesseract.js (berjalan 100% lokal)
├── images/               # Asset gambar pendukung (screenshot & ikon)
│   ├── popup.png
│   └── blocked.png
└── README.md             # Dokumentasi proyek
```

---

## 🚀 Cara Pemasangan (Developer Mode)

1. **Unduh / Clone Repositori**:
   Salin repositori ini ke komputer lokal Anda.

2. **Buka Halaman Ekstensi Chrome**:
   Buka peramban Google Chrome (atau browser berbasis Chromium seperti Edge/Brave), lalu navigasikan ke:
   ```text
   chrome://extensions/
   ```

3. **Aktifkan Developer Mode**:
   Geser sakelar **Developer mode** di pojok kanan atas ke posisi aktif.

4. **Muat Ekstensi**:
   - Klik tombol **Load unpacked** di pojok kiri atas.
   - Pilih folder proyek yang berisi berkas `manifest.json`.

5. **Selesai**:
   Ekstensi **Anti-Judi OCR Scanner** kini siap digunakan! Ikon ekstensi akan muncul pada toolbar browser Anda.

---

## ⚙️ Panduan Penggunaan

1. Klik ikon ekstensi **Anti-Judi OCR Scanner** di toolbar browser.
2. **Sakelar Utama**: Aktifkan atau nonaktifkan proteksi sesuai kebutuhan.
3. **Pilih Mode Deteksi**:
   - Gunakan **Balanced** untuk penggunaan sehari-hari.
   - Gunakan **Strict** jika ingin memindai teks di dalam gambar/banner.
4. **Pilih Aksi Pemblokiran**: Sesuaikan penanganan saat terdeteksi (Tutup tab, Redirect, atau Blur).
5. **Daftar Whitelist**: Masukkan domain yang ingin dikecualikan (satu domain per baris, contoh: `wikipedia.org`).

---

## 🔒 Keamanan & Privasi

- **Tanpa Telemetri / Tracking**: Ekstensi ini tidak mengumpulkan, menyimpan, atau mengirimkan riwayat penelusuran (*browsing history*), URL, maupun data pribadi Anda.
- **Eksekusi Lokal**: Seluruh engine pemrosesan (termasuk pustaka OCR Tesseract) diikutsertakan secara lokal di dalam ekstensi. Tidak ada dependensi API eksternal yang dihubungi saat proses deteksi berlangsung.

---

<p align="center">
  Dibuat dengan ❤️ untuk menciptakan ruang digital yang aman dan bebas dari judi online.
</p>

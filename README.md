# Anti-Judi OCR Scanner Extension

Ekstensi Chrome berbasis Manifest V3 yang dirancang untuk mendeteksi dan memblokir akses ke situs web yang terindikasi mengandung konten judi online. Ekstensi ini memindai teks halaman dan gambar menggunakan teknologi OCR (Optical Character Recognition) secara lokal.

## Tampilan Ekstensi

| Popup Pengaturan | Halaman Blokir (`blocked.html`) |
| :---: | :---: |
| ![Popup Pengaturan](images/popup.png) | ![Halaman Blokir](images/blocked.png) |

## Fitur Utama

- **Pemindaian Teks & Gambar**: Mendeteksi indikasi judi baik dari URL, judul halaman, teks konten, maupun teks di dalam gambar (menggunakan OCR Tesseract.js secara lokal).
- **Tiga Mode Deteksi**:
  - **Cepat (Quick)**: Memeriksa URL dan judul halaman.
  - **Seimbang (Balanced)**: Memeriksa URL, judul, dan sampel teks halaman.
  - **Ketat (Strict)**: Memeriksa URL, judul, teks halaman, serta melakukan pemindaian OCR pada gambar.
- **Dua Pilihan Aksi**:
  - **Tutup Tab**: Tab yang terdeteksi mengandung konten judi akan langsung ditutup secara otomatis.
  - **Redirect ke Halaman Blokir**: Mengalihkan pengguna ke halaman informasi pemblokiran lokal (`blocked.html`).
- **Whitelist Domain**: Pengguna dapat memasukkan domain tertentu agar dikecualikan dari pemindaian (satu domain per baris).
- **Optimasi Performa**: Menggunakan daftar kata kunci terkurasi untuk efisiensi tinggi tanpa membebani memori CPU dan mencegah *false positive* pada kata-kata umum (seperti mendeteksi "USB slot" atau domain ".jp").

## Struktur Berkas

- **`manifest.json`**: Konfigurasi manifest ekstensi Chrome (V3).
- **`background.js`**: Background worker untuk menangani aksi penutupan tab secara aman.
- **`content.js`**: Content script utama yang memindai halaman web, memantau perubahan DOM dengan `MutationObserver`, dan mengirim data gambar ke Tesseract.js.
- **`keywords.js`**: Daftar kata kunci judi yang terkurasi untuk pencocokan cepat.
- **`blocked.html`**: Halaman peringatan lokal ketika suatu situs berhasil diblokir.
- **`popup.html` & `popup.js`**: Tampilan antarmuka popup untuk mengubah pengaturan proteksi, mode deteksi, aksi blokir, dan domain whitelist.
- **`tesseract.min.js`**: Pustaka OCR Tesseract.js yang berjalan sepenuhnya secara lokal di sisi klien.

## Cara Pemasangan (Developer Mode)

1. Unduh atau salin seluruh direktori proyek ini ke komputer Anda.
2. Buka browser Google Chrome dan navigasikan ke `chrome://extensions/`.
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik tombol **Load unpacked** di pojok kiri atas.
5. Pilih folder proyek yang berisi berkas `manifest.json`.
6. Ekstensi **Anti-Judi OCR Scanner** kini aktif dan dapat dikonfigurasi melalui ikon ekstensi di toolbar browser.

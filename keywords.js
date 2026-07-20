// Daftar kata kunci judi yang dikurasi secara ketat untuk efisiensi tinggi dan akurasi maksimal.
// Menghindari kata tunggal yang terlalu umum (seperti "slot", "jp", "wd", "bet") guna mencegah false-positive pada situs biasa
// (misal: "USB slot", domain ".jp", kata "download" yang mengandung "wd", dsb).
(function buildKeywords() {
  const keywords = [
    // Istilah Umum Judi/Taruhan (Indonesia & Inggris terkait)
    "judi online",
    "judi bola",
    "taruhan bola",
    "taruhan online",
    "judi slot",
    "situs judi",
    "bandar judi",
    "bandar togel",
    "togel online",
    "togel singapore",
    "togel hongkong",
    "togel sydney",
    "sabung ayam",
    "poker online",
    "bandar poker",
    "dominoqq",
    "capsa susun",
    "casino online",
    "kasino online",
    "live casino",
    "roulette online",
    "blackjack online",
    "baccarat online",
    "bakarat online",
    "sicbo online",
    "slot online",
    "slot gacor",
    "slot maxwin",
    "situs slot",
    "main slot",
    "game slot",
    "dunia slot",
    "deposit pulsa tanpa potongan",
    "depo pulsa",
    "anti rungkad",
    "akun pro thailand",
    "akun pro kamboja",
    "akun pro jepang",
    "akun pro rusia",
    
    // Fitur / Bahasa Slang Judi
    "rtp slot",
    "rtp live",
    "pola gacor",
    "jam gacor",
    "bocoran slot",
    "trik slot",
    "pola slot",
    "maxwin",
    "jackpot slot",
    "free spin slot",
    "double chance slot",
    
    // Nama Game / Provider Populer
    "sweet bonanza",
    "gates of olympus",
    "mahjong ways",
    "starlight princess",
    "wild bandito",
    "caishen wins",
    "koi gate",
    "joker123",
    "mega888",
    "habanero slot",
    "pragmatic play",
    "pg soft",
    "spadegaming",
    "microgaming",
    "playtech",
    "sbobet",
    "ibcbet",
    
    // Transaksi terkait judi (spesifik)
    "deposit judi",
    "withdraw judi",
    "wd judi"
  ];

  // Ekspor ke global scope agar bisa diakses oleh content.js
  globalThis.TERLARANG = keywords.map(kata => kata.toLowerCase().trim());
})();

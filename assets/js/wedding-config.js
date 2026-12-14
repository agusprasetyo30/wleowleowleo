/**
 * The Wedding Gazette — Single Source of Truth Configuration
 *
 * Replace the stress-test dummy data below with your actual wedding details.
 * IMPORTANT (GitHub Pages): Keep all internal asset paths relative (`./assets/...`).
 * Only `meta.siteUrl` and `meta.ogImage` should use absolute HTTPS URLs.
 */
window.WEDDING_CONFIG = {
  api: {
    // Deployed Google Apps Script Web App (/exec) URL
    googleSheetsEndpoint: "https://script.google.com/macros/s/AKfycbygruxjdoOcstFzMuBMG8GF9Ab47Rg2RMgIfry8RQZxjyLzQLsJboP1JCY-YUq9h7C1/exec",
    useLocalFallbackIfEmpty: true,
    requestTimeoutMs: 12000,
    cooldownSeconds: 15
  },

  meta: {
    publicationName: "The Wedding Gazette",
    publicationSubhead: "EDISI KHUSUS PERNIKAHAN · TERBIT TERBATAS",
    siteUrl: "https://username.github.io/repo-name/",
    ogImage: "https://username.github.io/repo-name/assets/img/og-image.jpg?v=1",
    editionNumber: "NO. 01 / 2027",
    volumeLabel: "VOL. I",
    city: "Surabaya",
    priceLabel: "DOA RESTU"
  },

  admin: {
    // Lightweight client-side UX gate only (not cryptographic security on public GitHub Pages)
    pin: "2027"
  },

  couple: {
    groomShort: "Bleki",
    brideShort: "Ocil",
    groomFull: "Bleki Pratama Wijaya, S.Kom., M.T.",
    groomParents: "Putra pertama dari Bpk. Hendra Wijaya Kusuma & Ibu Ratna Sari Dewi",
    groomPhoto: "./assets/img/groom.webp",
    groomCaption: "Mempelai Pria · Surabaya",
    brideFull: "Ocil Kusuma Putri, S.Ars.",
    brideParents: "Putri kedua dari Bpk. Ir. Budi Santoso & Ibu Dra. Dewi Lestari",
    bridePhoto: "./assets/img/bride.webp",
    brideCaption: "Mempelai Wanita · Surabaya",
    coverPhoto: "./assets/img/cover.webp",
    coverCaption: "Bleki & Ocil — Potret prapernikahan di kawasan bersejarah Jalan Tunjungan, Surabaya.",
    coverHeadline: "Bleki & Ocil Memulai Babak Baru",
    coverDeck: "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengabarkan hari bahagia penyatuan dua keluBleki.",
    quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    quoteSource: "Q.S. AR-RUM: 21"
  },

  event: {
    weddingDateISO: "2027-02-20T08:00:00+07:00",
    displayDate: "SABTU, 20 FEBRUARI 2027",
    akadTitle: "Akad Nikah",
    akadTime: "08.00 – 10.00 WIB",
    akadVenue: "Balai Adika, Hotel Majapahit Surabaya",
    resepsiTitle: "Resepsi Pernikahan",
    resepsiTime: "11.00 – 14.00 WIB",
    resepsiVenue: "Garden Courtyard, Hotel Majapahit Surabaya",
    fullAddress: "Jl. Tunjungan No. 65, Genteng, Kec. Genteng, Kota Surabaya, Jawa Timur 60275",
    dresscode: "Earth Tone / Monokrom",
    dresscodeNote: "Disarankan mengenakan nuansa krem, cokelat hangat, hitam, atau putih gading.",
    mapsUrl: "https://maps.google.com/?q=Hotel+Majapahit+Surabaya",
    calendarUrl: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Bleki+%26+Ocil&dates=20270220T010000Z/20270220T070000Z&details=Akad+Nikah+%2808.00-10.00+WIB%29+%26+Resepsi+%2811.00-14.00+WIB%29+Bleki+Pratama+Wijaya+%26+Ocil+Kusuma+Putri&location=Hotel+Majapahit+Surabaya%2C+Jl.+Tunjungan+No.+65%2C+Surabaya"
  },

  stats: [
    {
      value: "1.825",
      label: "Hari Bersama",
      note: "Sejak perkenalan pertama di Surabaya"
    },
    {
      value: "412",
      label: "Cangkir Kopi",
      note: "Obrolan panjang tentang rumah & masa depan"
    },
    {
      value: "7",
      label: "Kota Dijelajahi",
      note: "Dari Jalan Tunjungan hingga kaki Bromo"
    },
    {
      value: "1",
      label: "Janji Seumur Hidup",
      note: "Diikrarkan pada 20 Februari 2027"
    }
  ],

  timeline: [
    {
      year: "2022",
      title: "Pertemuan Pertama di Tunjungan",
      description: "Berawal dari proyek kolaborasi arsitektur dan teknologi yang mempertemukan kami di sebuah kedai kopi tua."
    },
    {
      year: "2024",
      title: "Menyelaraskan Langkah",
      description: "Dua tahun penuh pembelajaran, tawa, dan keyakinan bahwa rumah terbaik adalah saling menguatkan."
    },
    {
      year: "2026",
      title: "Lamaran & Restu KeluBleki",
      description: "Kedua keluBleki besar bersilaturahmi di Surabaya, memohon doa restu menuju hari pernikahan."
    }
  ],

  gallery: [
    {
      id: "gal-01",
      src: "./assets/img/gallery-01.webp",
      alt: "Potret Bleki dan Ocil di koridor klasik Surabaya",
      caption: "Koridor Tua — Langkah pelan di bawah lengkung kolonial Jalan Tunjungan.",
      dateLabel: "ARSIP 01"
    },
    {
      id: "gal-02",
      src: "./assets/img/gallery-02.webp",
      alt: "Bleki dan Ocil berbincang di taman sore hari",
      caption: "Sore di Taman — Percakapan sederhana yang tak pernah terasa singkat.",
      dateLabel: "ARSIP 02"
    },
    {
      id: "gal-03",
      src: "./assets/img/gallery-03.webp",
      alt: "Detail cincin dan catatan tangan undangan",
      caption: "Catatan Kecil — Draf janji dan rencana rumah yang ditulis bersama.",
      dateLabel: "ARSIP 03"
    },
    {
      id: "gal-04",
      src: "./assets/img/gallery-04.webp",
      alt: "Potret hitam putih Bleki dan Ocil saling menatap",
      caption: "Satu Pandangan — Hening sejenak di tengah riuh kota Surabaya.",
      dateLabel: "ARSIP 04"
    },
    {
      id: "gal-05",
      src: "./assets/img/gallery-05.webp",
      alt: "Bleki dan Ocil berjalan bersama membawa buket bunga",
      caption: "Bunga Kering — Nuansa klasik yang menjadi warna perayaan kami.",
      dateLabel: "ARSIP 05"
    },
    {
      id: "gal-06",
      src: "./assets/img/gallery-06.webp",
      alt: "Potret akhir prapernikahan Bleki dan Ocil",
      caption: "Menuju Februari — Menghitung hari menuju akad dan doa bersama.",
      dateLabel: "ARSIP 06"
    }
  ],

  gifts: {
    intro: "Kehadiran dan doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Apabila berkenan memberikan tanda kasih, dapat disampaikan melalui rekening atau alamat berikut:",
    accounts: [
      {
        bank: "Bank Central Asia (BCA)",
        accountNumber: "0881234567",
        accountHolder: "Bleki Pratama Wijaya",
        note: "KCP Darmo Surabaya"
      },
      {
        bank: "Bank Mandiri",
        accountNumber: "1420098765432",
        accountHolder: "Ocil Kusuma Putri",
        note: "KCP Basuki Rahmat Surabaya"
      }
    ],
    physicalAddress: {
      title: "Kirim Kado Fisik",
      recipient: "Bleki Pratama Wijaya / Ocil Kusuma Putri",
      phone: "0812-3456-7890",
      address: "Jl. Dharmawangsa Dalam Selatan No. 18, Airlangga, Kec. Gubeng, Kota Surabaya, Jawa Timur 60286"
    }
  },

  audio: {
    bgmPath: "./assets/audio/bgm-rapsodi.mp3",
    sfxPath: "./assets/audio/sfx-paper2.mp3",
    bgmVolume: 0.4,
    sfxVolume: 1
  },

  credit: {
    enabled: true,
    kicker: "IKLAN BARIS • POJOK REDAKSI",
    headline: "Dibuat & Didesain Sendiri oleh Mempelai Pria (Agus Prasetyo)",
    body: "Iya, undangan ini dikoding sendiri (dengan revisi penuh cinta dari mempelai wanita). Butuh jasa bikin website atau aplikasi? Mumpung yang punya hajat masih terima order:",
    // Opsional: ganti dengan gambar meme kucing (.webp/.jpg/.png/.gif); otomatis disembunyikan jika file belum ada
    memeImage: "./assets/img/meme-cat.webp",
    memeAlt: "Meme kucing redaksi mempelai pria",
    memeCaption: "Fig. 07 — Tim IT",
    ctaLabel: "Lihat Portofolio & Kontak",
    ctaUrl: "https://agusprasetyo30.github.io/profile-site/"
  },

  seedWishes: [
    {
      timestamp: "2027-01-12T09:15:00+07:00",
      guest_name: "Bpk. Dr. Ir. Hendrawan Santoso, M.Sc.",
      attendance: "HADIR",
      guest_count: 2,
      message: "Selamat menempuh hidup baru untuk Bleki dan Ocil. Semoga menjadi keluBleki yang sakinah, mawaddah, warahmah, dan selalu rukun hingga menua bersama."
    },
    {
      timestamp: "2027-01-14T16:40:00+07:00",
      guest_name: "Rania Larasati & KeluBleki",
      attendance: "DOA DARI JAUH",
      guest_count: 1,
      message: "Mohon maaf belum bisa hadir langsung ke Surabaya karena dinas di Jakarta. Doa terbaik selalu menyertai langkah baru kalian berdua!"
    },
    {
      timestamp: "2027-01-18T11:05:00+07:00",
      guest_name: "Dimas Prakoso, S.T.",
      attendance: "HADIR",
      guest_count: 2,
      message: "Akhirnya edisi spesial ini terbit juga! InsyaAllah hadir di Balai Adika bersama istri. Lancar sampai hari H ya!"
    }
  ]
};

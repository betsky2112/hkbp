import type { NatalConfig } from '@/types/natal';

/**
 * Konfigurasi terpusat Undangan Digital & Penggalangan Dana Natal Remaja dan Naposobulung HKBP Sei Rampah.
 * Ubah data gereja, ayat tema, susunan panitia, tanda tangan, dan nomor rekening di file ini
 * tanpa perlu mengubah kode komponen UI.
 */
export const natalConfig: NatalConfig = {
  site: {
    appName: 'Undangan Natal Remaja dan Naposobulung HKBP Sei Rampah',
    churchName: 'HKBP Sei Rampah',
    resortName: 'Resort Sei Rampah',
    regionName: 'Distrik XIV Tebing Tinggi Deli',
    logoPath: '/images/logo-hkbp.svg',
    ogTitlePrefix:
      'Undangan & Proposal Kasih Natal Remaja dan Naposobulung HKBP Sei Rampah',
    ogDescription:
      'Syalom & Horas! Mari dukung dan hadiri Perayaan Natal Remaja dan Naposobulung HKBP Sei Rampah Resort Sei Rampah Tahun 2026.',
    audioSrc: '/audio/natal-instrument.mp3',
    audioTitle: 'Instrumen Malam Kudus (Silent Night)',
  },

  event: {
    coverTitle: 'Undangan & Proposal Kasih Natal Remaja dan Naposobulung',
    coverSubtitle: 'Tahun 2026',
    themeLabel: 'Tema Natal',
    themeVerse:
      '“Kemuliaan bagi Allah di tempat yang mahatinggi dan damai sejahtera di bumi di antara manusia yang berkenan kepada-Nya.”',
    themeReference: 'Lukas 2 : 14',
    subTheme:
      'Melalui sukacita Natal, Remaja dan Naposobulung HKBP Sei Rampah dipersatukan dalam kasih Kristus untuk menjadi terang, mempererat persaudaraan, dan membawa damai sejahtera bagi gereja serta sesama.',
    greetingTitle: 'Syalom & Horas, Bapak/Ibu & Saudara/i Terkasih!',
    introParagraphs: [
      'Dengan penuh sukacita dan kasih Kristus, kami Panitia Natal Remaja dan Naposobulung (RNHKBP) HKBP Sei Rampah Resort Sei Rampah menyampaikan salam damai sejahtera kepada Bapak/Ibu, Saudara/i, serta rekan-rekan Remaja dan Naposobulung di mana pun berada.',
      'Melalui undangan digital resmi ini, kami mengundang kehadiran Bapak/Ibu dan Saudara/i sekalian untuk bersama-sama merayakan sukacita Natal, serta memohon dukungan doa dan sumbangan kasih (Tumpak) demi terselenggaranya Perayaan Natal Remaja dan Naposobulung HKBP Sei Rampah Tahun 2026 yang khidmat dan penuh berkat.',
    ],
    dayDateDisplay: 'Sabtu, 26 Desember 2026',
    timeDisplay: 'Pukul 19.00 WIB – Selesai',
    isoStartDate: '2026-12-26T19:00:00+07:00',
    venueName: 'Gedung Gereja HKBP Sei Rampah',
    venueAddress:
      'Sei Rampah, Kec. Sei Rampah, Kab. Serdang Bedagai, Sumatera Utara',
    googleMapsUrl: 'https://maps.google.com/?q=Gereja+HKBP+Sei+Rampah',
    dressCode: 'Busana Rapi / Nuansa Natal & Ulos Batak (Opsional)',
  },

  committee: {
    termTitle:
      'Susunan Panitia Natal Remaja dan Naposobulung HKBP Sei Rampah 2026',
    core: [
      {
        role: 'Ketua Panitia',
        name: 'Jhonatan Hutabarat',
        cityOrOrigin: 'Remaja & Naposobulung',
      },
      {
        role: 'Wakil Ketua',
        name: 'Monica Simanjuntak',
        cityOrOrigin: 'Remaja & Naposobulung',
      },
      {
        role: 'Sekretaris',
        name: 'Kevin Lumbantobing',
        cityOrOrigin: 'Remaja & Naposobulung',
      },
      {
        role: 'Bendahara',
        name: 'Grace Sihombing',
        cityOrOrigin: 'Remaja & Naposobulung',
      },
    ],
    sections: [
      {
        id: 'acara',
        name: 'Seksi Acara & Ibadah',
        coordinator: 'Ruth Pasaribu',
        members: [
          'Ruth Pasaribu (Koordinator)',
          'Daniel Sitompul',
          'Ester Nainggolan',
          'Yosua Manullang',
        ],
      },
      {
        id: 'musik',
        name: 'Seksi Koor & Musik',
        coordinator: 'Samuel Panggabean',
        members: [
          'Samuel Panggabean (Koordinator)',
          'Debora Siahaan',
          'Christian Sinaga',
          'Natasya Siregar',
        ],
      },
      {
        id: 'dana',
        name: 'Seksi Dana & Humas',
        coordinator: 'Andreas Nababan',
        members: [
          'Andreas Nababan (Koordinator)',
          'Putri Tampubolon',
          'Michael Pardede',
          'Sarah Situmorang',
        ],
      },
      {
        id: 'dekorasi',
        name: 'Seksi Dekorasi & Perlengkapan',
        coordinator: 'Riky Silaban',
        members: [
          'Riky Silaban (Koordinator)',
          'Tio Pakpahan',
          'Bintang Marpaung',
          'Aldo Aritonang',
        ],
      },
      {
        id: 'konsumsi',
        name: 'Seksi Konsumsi & Penerima Tamu',
        coordinator: 'Melisa Panjaitan',
        members: [
          'Melisa Panjaitan (Koordinator)',
          'Febrianti Hutasoit',
          'Clara Simbolon',
          'Nadia Purba',
        ],
      },
    ],
  },

  endorsement: {
    locationAndDate: 'Sei Rampah, November 2026',
    topHeading: 'Hormat Kami,',
    topSubheading: 'Panitia Natal Remaja dan Naposobulung HKBP Sei Rampah',
    middleHeading: 'Mengetahui & Mengesahkan,',
    stampImage: '/images/stempel-panitia.svg',
    ketua: {
      role: 'Ketua Panitia',
      name: 'Jhonatan Hutabarat',
      signatureImage: '/images/ttd-ketua.svg',
    },
    sekretaris: {
      role: 'Sekretaris Panitia',
      name: 'Kevin Lumbantobing',
      signatureImage: '/images/ttd-sekretaris.svg',
    },
    paniroi: {
      role: 'Paniroi / Parinoi RNHKBP',
      name: 'St. Parlindungan Sitorus',
      titleNote: 'Pembina Remaja & Naposobulung',
      signatureImage: '/images/ttd-paniroi.svg',
    },
    pendeta: {
      role: 'Pendeta / Uluan Huria',
      name: 'Pdt. Martua Simamora, S.Th',
      titleNote: 'Uluan Huria HKBP Sei Rampah',
      signatureImage: '/images/ttd-pendeta.svg',
    },
  },

  donation: {
    appealTitle: 'Tumpak & Sumbangan Kasih Natal',
    appealMessage:
      'Setiap dukungan kasih yang Bapak/Ibu dan Saudara/i berikan sangat berarti untuk mendukung pelaksanaan ibadah, perlengkapan Natal, paduan suara, serta pelayanan Remaja dan Naposobulung HKBP Sei Rampah.',
    transparencyNotes: [
      'Ibadah, Liturgi, Musik & Perlengkapan Natal',
      'Konsumsi Bersama Jemaat, Remaja & Naposobulung',
      'Aksi Kasih / Diakonia Sosial Natal Huria',
    ],
    accounts: [
      {
        id: 'bri',
        bankName: 'Bank BRI',
        shortCode: 'BRI',
        accountNumber: '005301024891503',
        accountHolder: 'Grace Sihombing (Bendahara Panitia)',
        accentColor: 'blue',
      },
      {
        id: 'mandiri',
        bankName: 'Bank Mandiri',
        shortCode: 'MANDIRI',
        accountNumber: '1070015928374',
        accountHolder: 'Grace Sihombing (Bendahara Panitia)',
        accentColor: 'navy',
      },
      {
        id: 'dana',
        bankName: 'DANA / GoPay',
        shortCode: 'DANA',
        accountNumber: '081234567890',
        accountHolder: 'Grace Sihombing',
        accentColor: 'teal',
      },
    ],
    qris: {
      enabled: true,
      merchantName: 'Panitia Natal RNHKBP Sei Rampah',
      nmid: 'ID1020304050607',
      imageSrc: '/images/qris-natal.svg',
      downloadFileName: 'QRIS-Natal-RNHKBP-Sei-Rampah.svg',
    },
    whatsapp: {
      treasurerName: 'Grace Sihombing (Bendahara)',
      phoneNumber: '081234567890',
      suggestedAmounts: [50000, 100000, 250000, 500000],
    },
  },

  initialWishes: [
    {
      id: 'seed-1',
      name: 'Budi Sinaga',
      domisili: 'Jakarta Selatan',
      attendance: 'belum_bisa',
      message:
        'Horas! Semoga perayaan Natal Remaja dan Naposobulung HKBP Sei Rampah tahun ini berjalan lancar, penuh sukacita, dan semakin mempererat persaudaraan kita.',
      createdAt: '2026-11-10T09:15:00+07:00',
    },
    {
      id: 'seed-2',
      name: 'Rismauli Tampubolon',
      domisili: 'Medan',
      attendance: 'hadir',
      message:
        'Syalom dongan-dongan RNHKBP Sei Rampah! Puji Tuhan bisa hadir bersama merayakan Natal di gereja tanggal 26 Desember nanti!',
      createdAt: '2026-11-11T14:30:00+07:00',
    },
    {
      id: 'seed-3',
      name: 'Parulian Marpaung',
      domisili: 'Batam',
      attendance: 'belum_bisa',
      message:
        'Tuhan memberkati seluruh panitia yang melayani. Mohon maaf belum bisa hadir langsung tahun ini karena jadwal kerja, doa dan tumpak menyusul.',
      createdAt: '2026-11-12T19:45:00+07:00',
    },
  ],
};

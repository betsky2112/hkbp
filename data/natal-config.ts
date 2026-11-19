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
        ogTitlePrefix: 'Undangan & Proposal Kasih Natal Remaja dan Naposobulung HKBP Sei Rampah',
        ogDescription:
            'Syalom & Horas! Mari dukung dan hadiri Perayaan Natal Remaja dan Naposobulung HKBP Sei Rampah Resort Sei Rampah Tahun 2026.',
        audioSrc: '/audio/natal-instrument.mp3',
        audioTitle: 'Instrumen Malam Kudus (Silent Night)',
    },

    event: {
        coverTitle: 'Undangan & Proposal Kasih Natal Remaja dan Naposobulung',
        coverSubtitle: 'Tahun 2026',
        themeLabel: 'Tema Natal',
        themeVerse: '“You are the light of the world”',
        themeReference: 'Matthew 5 : 14',
        subTheme:
            'As Christ, the Light of the World, Was Born, We Are Called to Shine His Love and Hope to All Nations. (Ketika Kristus, Terang Dunia, telah lahir, kita dipanggil untuk memancarkan kasih dan pengharapan-Nya kepada segala bangsa.)',
        greetingTitle: 'Syalom & Horas, Bapak/Ibu & Saudara/i Terkasih!',
        introParagraphs: [
            'Dengan penuh sukacita dan kasih Kristus, kami Panitia Natal Remaja dan Naposobulung (RNHKBP) HKBP Sei Rampah Resort Sei Rampah menyampaikan salam damai sejahtera kepada Bapak/Ibu, Saudara/i, serta rekan-rekan Remaja dan Naposobulung di mana pun berada.',
            'Melalui undangan digital resmi ini, kami mengundang kehadiran Bapak/Ibu dan Saudara/i sekalian untuk bersama-sama merayakan sukacita Natal, serta memohon dukungan doa dan sumbangan kasih (Tumpak) demi terselenggaranya Perayaan Natal Remaja dan Naposobulung HKBP Sei Rampah Tahun 2026 yang khidmat dan penuh berkat.',
        ],
        dayDateDisplay: 'Sabtu, 26 Desember 2026',
        timeDisplay: 'Pukul 19.00 WIB – Selesai',
        isoStartDate: '2026-12-26T19:00:00+07:00',
        venueName: 'Gedung Gereja HKBP Sei Rampah',
        venueAddress: 'Sei Rampah, Kec. Sei Rampah, Kab. Serdang Bedagai, Sumatera Utara',
        googleMapsUrl: 'https://maps.google.com/?q=Gereja+HKBP+Sei+Rampah',
        dressCode: 'Busana Rapi / Nuansa Natal & Ulos Batak (Opsional)',
    },

    committee: {
        termTitle: 'Susunan Panitia Natal Remaja dan Naposobulung HKBP Sei Rampah 2026',
        core: [
            {
                role: 'Ketua Panitia',
                name: 'Ferdinand Panjaitan',
                cityOrOrigin: 'Remaja & Naposobulung',
            },
            {
                role: 'Sekretaris',
                name: 'Anggraini Sitanggang',
                cityOrOrigin: 'Remaja & Naposobulung',
            },
            {
                role: 'Bendahara',
                name: 'Gysel Sitompul',
                cityOrOrigin: 'Remaja & Naposobulung',
            },
        ],
        sections: [
            {
                id: 'acara',
                name: 'Seksi Acara',
                coordinator: 'Grace Marbun',
                members: [],
            },
            {
                id: 'dana',
                name: 'Seksi Dana',
                coordinator: 'Tiara Simatupang',
                members: [],
            },
            {
                id: 'dekorasi',
                name: 'Seksi Dekorasi dan Perlengkapan',
                coordinator: 'Grace Ambarita',
                members: [],
            },
            {
                id: 'konsumsi',
                name: 'Seksi Konsumsi',
                coordinator: 'Despi Simanungkalit',
                members: [],
            },
            {
                id: 'penerima-tamu',
                name: 'Seksi Penerima Tamu',
                coordinator: 'Putri Pasaribu',
                members: [],
            },
        ],
    },

    endorsement: {
        locationAndDate: 'Sei Rampah, November 2026',
        topHeading: 'Hormat Kami,',
        topSubheading: 'Panitia Pelaksana & BPH Naposobulung HKBP Sei Rampah',
        middleHeading: 'Mengetahui & Mengesahkan,',
        stampImage: '/images/stempel-panitia.svg',
        ketuaBph: {
            role: 'Ketua BPH Naposo',
            name: 'Gabriel Tampubolon',
            titleNote: 'BPH Naposobulung HKBP Sei Rampah',
            signatureImage: '/images/ttd-bph.svg',
        },
        ketua: {
            role: 'Ketua Panitia',
            name: 'Ferdinand Panjaitan',
            signatureImage: '/images/ttd-ketua.svg',
        },
        sekretaris: {
            role: 'Sekretaris Panitia',
            name: 'Anggraini Sitanggang',
            signatureImage: '/images/ttd-sekretaris.svg',
        },
        paniroiRemaja: {
            role: 'Paniroi Remaja',
            name: 'cSt. A Br. Saragih',
            titleNote: 'Pembina Remaja HKBP Sei Rampah',
            signatureImage: '/images/ttd-paniroi.svg',
        },
        paniroiNaposo: {
            role: 'Paniroi Naposo',
            name: 'St. M Siagian, SP, CT',
            titleNote: 'Pembina Naposobulung HKBP Sei Rampah',
            signatureImage: '/images/ttd-paniroi.svg',
        },
        paniroi: {
            role: 'Paniroi RNHKBP',
            name: 'St. M Siagian, SP, CT & cSt. A Br. Saragih',
            titleNote: 'Pembina Remaja & Naposobulung',
            signatureImage: '/images/ttd-paniroi.svg',
        },
        pendeta: {
            role: 'Pendeta Resort',
            name: 'Pdt. R Hutapea, STh',
            titleNote: 'Pendeta HKBP Resort Sei Rampah',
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
        proofRequirementNote:
            'Untuk semua transaksi tolong sertakan bukti tfnya ya kakak, abang dan teman-teman.',
        costEstimations: [
            {
                id: 'sie-dana',
                sectionName: 'Sie Dana',
                amount: 3470000,
            },
            {
                id: 'sie-acara',
                sectionName: 'Sie Acara',
                amount: 1567000,
            },
            {
                id: 'sie-konsumsi',
                sectionName: 'Sie Konsumsi',
                amount: 2580000,
            },
            {
                id: 'sie-perlengkapan',
                sectionName: 'Sie Perlengkapan',
                amount: 1951000,
            },
        ],
        accounts: [
            {
                id: 'bni',
                bankName: 'Bank BNI',
                shortCode: 'BNI',
                accountNumber: '0296743447',
                accountHolder: 'Harda Pangihutan Sianipar',
                accentColor: 'amber',
            },
            {
                id: 'tiara',
                bankName: 'E-Wallet / Konfirmasi Transaksi',
                shortCode: 'DANA / WA',
                accountNumber: '082276342584',
                accountHolder: 'Tiara Sondang Sianipar',
                accentColor: 'teal',
            },
        ],
        qris: {
            enabled: false,
            merchantName: 'Panitia Natal RNHKBP Sei Rampah',
            nmid: 'ID1020304050607',
            imageSrc: '/images/qris-natal.svg',
            downloadFileName: 'QRIS-Natal-RNHKBP-Sei-Rampah.svg',
        },
        whatsapp: {
            treasurerName: 'Tiara Sondang Sianipar',
            phoneNumber: '082276342584',
            suggestedAmounts: [50000, 100000, 250000, 500000],
        },
    },

    initialWishes: [],
};

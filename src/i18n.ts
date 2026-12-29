// All website copy, Malay (default, at /) and English (at /en). Pages pick one with `t(lang)`.
export const LANGS = ['ms', 'en'] as const
export type Lang = (typeof LANGS)[number]

export const SITE = 'https://bukuresipi.com'
export const CONTACT = 'hafiz@hafizbahtiar.com'
export const STORES = { play: 'https://play.google.com/store/apps/details?id=com.bukuresipi' }

/** URL path of a page in a language: ('/auth/reset', 'en') -> '/en/auth/reset'. */
export const pathIn = (path: string, lang: Lang) => (lang === 'en' ? (path === '/' ? '/en' : `/en${path}`) : path)

const ms = {
    htmlLang: 'ms',
    ogLocale: 'ms_MY',
    other: { lang: 'en' as Lang, label: 'English', short: 'EN' },
    nav: { explore: "Terokai", how: 'Cara guna', faq: 'Soalan lazim', get: 'Muat turun' },
    home: {
        title: "Bukuresipi | Aplikasi simpan resipi dan tempat makan",
        description: "Aplikasi Android percuma: simpan resipi dari TikTok, cari kedai dan pasar berdekatan, rancang belanja keluarga, kongsi bil dan jejak bajet makan.",
        ogAlt: 'Bukuresipi: resipi dari TikTok tersalin ke dalam buku latihan',
        h1: "Nak masak apa? Nak makan di mana?",
        lead: "Bukuresipi ialah aplikasi Android percuma untuk menyimpan resipi dan tempat makan yang anda jumpa semasa skrol. Kongsi pautan atau tangkapan skrin, kemudian cari resipi ikut bahan di dapur atau pilih kedai di peta.",
        install: 'Dapatkan Bukuresipi di Google Play',
        play: 'Google Play',
        notebook: {
            dish: 'Ayam masak merah',
            lines: [
                ['2 ekor', ' ayam, potong 12'],
                ['10 tangkai', ' cili kering, rendam'],
                ['3 sudu besar', ' sos tomato'],
            ],
            gap: 'garam: tidak disebut dalam video',
            place: 'Warung Mak Teh',
            area: 'Kuala Terengganu, 2 cawangan',
            halal: '"Semua makanan kami halal"',
            halalSource: 'dipetik daripada kapsyen',
        },
        stepsTitle: 'Dari skrol ke simpanan',
        steps: [
            ['Kongsi', 'Tekan Kongsi di TikTok, Instagram, Facebook, YouTube atau mana-mana laman web, kemudian pilih Bukuresipi.'],
            ['Kami baca', 'Kapsyen, teks pada skrin dan maklumat laman dibaca untuk tahu sama ada ia resipi atau kedai makan.'],
            ['Tersimpan', 'Terima notifikasi apabila hasilnya sedia. Buka Simpanan untuk semak resipi atau lihat kedai yang berjaya dipetakan.'],
        ],
        tourTitle: "Terokai Bukuresipi",
        tourNote: "Paparan aplikasi dengan data dan peta contoh.",
        tourHint: "Ketik objek 3D, atau seret untuk memusingkannya.",
        tour: [
            { id: "01-home", label: "Utama", title: "Hari ini nak makan apa?", text: "Terokai resipi komuniti dan tempat makan berdekatan. Cari hidangan yang anda teringin atau tapis hasil mengikut resipi dan restoran.", steps: [["Terokai", "Lihat resipi komuniti dan tempat makan berdekatan."], ["Cari", "Taip hidangan yang anda teringin."], ["Tapis", "Tunjuk resipi sahaja, atau restoran sahaja."]] },
            { id: "02-saved", label: "Simpanan", title: "Mana resipi yang saya simpan?", text: "Cari nama hidangan atau kedai dalam satu senarai. Pilih Resipi atau Tempat untuk kecilkan carian." },
            { id: "04-pantry", label: "Dapur", title: "Ada ayam, bawang dan tomato?", text: "Masukkan bahan yang ada di dapur. Lihat apa yang boleh dimasak sekarang dan bahan yang masih kurang untuk resipi lain.", steps: [["Masukkan", "Tambah bahan yang ada di dapur."], ["Masak", "Lihat apa yang boleh dimasak sekarang."], ["Kurang", "Semak bahan yang masih perlu untuk resipi lain."]] },
            { id: "03-recipe", label: "Resipi", title: "Dua orang makan, resipi untuk empat?", text: "Ubah bilangan orang untuk melaraskan sukatan. Semak bahan, langkah dan alergen yang dikenal pasti. Anda juga boleh tulis resipi sendiri dan tambah gambar." },
            { id: "05-shopping", label: "Belanja", title: "Beli yang kurang sahaja", text: "Pilih senarai sendiri atau keluarga. Masukkan bahan daripada resipi, kecualikan yang sudah ada di dapur dan tanda barang yang dibeli." },
            { id: "08-map", label: "Peta", title: "Mana yang dekat?", text: "Cari kedai atau hidangan di peta. Semak jarak ke tempat simpanan dan lihat pasar yang beroperasi hari ini jika jadual tersedia." },
            { id: "06-place", label: "Tempat", title: "Cawangan mana nak pergi?", text: "Semak alamat dan dapatkan arah ke cawangan pilihan. Baca ulasan, beri penilaian atau simpan nota tentang hidangan yang anda mahu cuba." },
            { id: "07-receipts", label: "Resit", title: "Berapa baki bajet makan?", text: "Tetapkan bajet bulanan dan bandingkan perbelanjaan pada graf 12 bulan. Garis kuning menunjukkan had yang anda tetapkan." },
            { id: "09-visit", label: "Kongsi bil", title: "Siapa pesan teh ais?", text: "Buka tab Kongsi bil pada resit. Pilih siapa yang makan setiap hidangan, bahagikan kos lauk yang dikongsi dan hantar jumlah setiap orang. Tandakan siapa yang sudah bayar." },
        ],
        // One video per feature (scripts/video/<id>.html, `bun run video`): the steps are its captions too.
        features: [
            {
                id: 'map',
                title: 'Cari kedai berdekatan',
                text: "Cari hidangan yang anda teringin dan lihat cawangan berdekatan. Di Utama, semak juga pasar yang masih beroperasi hari ini dan waktu tutupnya jika tersedia.",
                steps: [
                    ['Cari', 'Taip nama makanan atau kedai. Yang paling dekat ditunjuk dahulu.'],
                    ['Simpan', 'Ketik kedai itu dan simpan ke buku anda. Pinnya datang dari peta.'],
                    ['Peta anda', 'Lihat kedai dan cawangan yang berjaya dipetakan.'],
                ],
            },
            {
                id: 'receipts',
                title: 'Resit jadi rekod',
                text: "Semak resit sebelum menyimpan. Jika makan bersama, bahagi bil ikut pesanan. Untuk catatan kalori, pilih item yang anda makan atau ambil gambar hidangan.",
                steps: [
                    ['Ambil gambar', 'Tekan + dan pilih Resit. Satu gambar sudah cukup.'],
                    ['Semak', 'Kedai, tarikh, jumlah dan item dibaca untuk anda. Tiada yang dikira sehingga anda simpan, dan gambarnya dipadam.'],
                    ['Perbelanjaan', 'Lihat belanja makan setiap bulan dan kedai yang paling kerap. Hanya anda yang nampak.'],
                ],
            },
            {
                id: 'family',
                title: 'Satu buku sekeluarga',
                text: "Kongsi resipi, tempat makan dan senarai belanja dengan keluarga. Pilih “Hanya saya” untuk simpanan peribadi.",
                steps: [
                    ['Jemput', 'Mulakan keluarga dan hantar pautan jemputan di WhatsApp. Pautan sah 7 hari.'],
                    ['Sertai', 'Mereka buka pautan dan sertai. Satu keluarga sehingga 3 orang.'],
                    ['Berkongsi', 'Kedai mereka muncul di peta anda dengan wajah yang menyimpannya. Pilih "Hanya saya" untuk yang peribadi.'],
                ],
            },
            {
                id: 'shopping',
                title: 'Senarai belanja dan lencana',
                text: "Tambah bahan yang belum ada di dapur ke senarai sendiri atau keluarga. Kumpul lencana peribadi apabila anda menyimpan resipi, kedai dan resit.",
                steps: [
                    ['Tambah', 'Di halaman resipi, tekan Tambah ke senarai. Bahan yang sama dari resipi lain dijumlahkan.'],
                    ['Tanda', 'Tanda barang semasa membeli, kemudian buang yang sudah dibeli sekali gus.'],
                    ['Lencana', 'Simpan kedai, resipi dan resit untuk naik dari Gangsa hingga Berlian. Hanya anda yang melihatnya.'],
                ],
            },
        ],
        honestTitle: "Semak sebelum guna",
        honestLead: "Bacaan automatik boleh tersilap. Semak sukatan dan maklumat alergen dengan sumber asal, dan betulkan butiran resit sebelum menyimpan.",
        honest: [
            ["Lokasi kedai", "Kedai yang alamatnya belum dikenal pasti boleh kekal dalam Simpanan tanpa pin."],
            ["Halal mengikut cawangan", "Petikan siaran dipaparkan berasingan daripada maklumat sijil JAKIM. Semak sijil di premis yang anda kunjungi."],
            ["Anggaran kalori", "Saiz sajian dan cara masakan boleh mengubah jumlah kalori. Semak hidangan sebelum merekodkannya."],
        ],
        worksWith: 'Berfungsi dengan',
        platforms: ['TikTok', 'Instagram', 'Facebook', 'YouTube', 'Google Maps', 'Laman web resipi', 'Tangkap layar'],
        faqTitle: 'Soalan lazim',
        faq: [
            ["Apa itu Bukuresipi?", "Bukuresipi ialah aplikasi Android percuma dari Malaysia. Kongsi pautan TikTok, Instagram, Facebook atau YouTube, dan aplikasi menyimpannya sebagai resipi dengan bahan dan langkah, atau sebagai tempat makan di peta anda. Ada juga senarai belanja keluarga, kongsi bil dan rekod bajet makan. Bukuresipi dibangunkan oleh Tri Digital Niaga, Kuala Lumpur."],
            ["Boleh tulis resipi sendiri?", "Boleh. Tulis bahan dan langkah, tambah gambar dan pilih siapa yang boleh melihat resipi. Pilih “Hanya saya” untuk simpanan peribadi."],
            ["Bagaimana saya catat kalori?", "Ambil gambar makanan atau pilih item yang anda makan daripada resit. Semak jenis hidangan dan saiz sajian. Tetapkan sasaran harian untuk membandingkannya dengan anggaran kalori anda."],
            ["Boleh minta e-Invois daripada kedai?", "Jika resit mempunyai kod QR e-Invois, imbas kod itu dan semak alamat laman sebelum membuka pautan peniaga. Lengkapkan permohonan di laman tersebut."],
            ["Bagaimana saya urus akaun?", "Log masuk dengan e-mel atau Google. Anda boleh tambah passkey pada peranti yang menyokongnya, semak senarai peranti dan log keluar daripada sesi lain."],
            ["Ada had penggunaan?", "Ada had harian untuk perkongsian siaran, imbasan resit dan gambar makanan. Anda boleh terus membuka simpanan apabila had dicapai."],
            ['Apa yang boleh saya kongsi?', 'Pautan TikTok, Instagram, Facebook, YouTube, Google Maps dan laman web resipi, atau tangkap layar daripada mana-mana aplikasi.'],
            ['Adakah maklumat halal disahkan?', 'Bukuresipi menunjukkan dua perkara berasingan: apa yang kedai atau hantaran itu sendiri katakan, berserta sumbernya; dan, jika dijumpai, premis itu dalam direktori halal awam JAKIM, dengan tarikh tamat sijil dan pautan untuk semak sendiri. Kami bukan badan pensijilan, dan data boleh lapuk. Semak sijil halal yang dipamerkan di premis.'],
            ['Bagaimana kalau hantaran tak lengkap?', 'Jika resipi berjaya dibaca, semak dan lengkapkan bahagian yang kurang. Jika pautan gagal dibaca, cuba kongsi tangkapan skrin.'],
            ['Di mana saya boleh muat turun Bukuresipi?', 'Bukuresipi kini tersedia untuk Android. Tekan butang Google Play di halaman ini untuk memasang aplikasi.'],
            ['Ada versi iPhone?', 'Belum buat masa ini. Versi iPhone memerlukan akaun pembangun Apple yang berbayar, jadi kami akan mulakan apabila ada penaja.'],
            ['Bukuresipi percuma?', 'Ya. Aplikasi ini percuma, dan ada iklan di halaman Utama yang membantu menampung kosnya.'],
            ['Resipi atau resepi?', 'Kami menggunakan ejaan “resipi” dalam aplikasi. Anda boleh simpan pelbagai jenis resipi seperti lauk, kek, kuih dan minuman.'],
            ['Bahasa apa yang disokong?', 'Bahasa Melayu dan Inggeris. Resipi disimpan dalam bahasa asal hantaran. Pilih tema cerah atau gelap dalam tetapan.'],
        ],
        ctaTitle: "Cuba dengan resipi kegemaran anda",
        ctaText: 'Pasang Bukuresipi di Google Play. Buka resipi yang anda suka, tekan Kongsi dan pilih Bukuresipi.',
        footer: "Resipi dan tempat makan dari media sosial, tersimpan di satu tempat.",
        footerTop: 'Kembali ke atas',
        footerDelete: 'Padam akaun',
        footerCredits: 'Penghargaan',
        footerPrivacy: 'Privasi',
        footerTerms: 'Terma',
    },
    terms: {
        title: 'Terma Penggunaan - Bukuresipi',
        description: 'Peraturan menggunakan Bukuresipi: akaun, kandungan yang anda kongsi, ketepatan maklumat, dan tanggungjawab.',
        heading: 'Terma Penggunaan',
        updated: 'Dikemas kini 21 November 2026',
        intro: 'Bukuresipi dikendalikan oleh Tri Digital Niaga (SSM 202603244841), Kuala Lumpur, Malaysia. Dengan menggunakan aplikasi atau laman web ini, anda bersetuju dengan terma ini. Cara kami mengendalikan data anda diterangkan dalam Dasar Privasi.',
        sections: [
            {
                title: 'Akaun anda', items: [
                    'Anda mesti berumur 13 tahun ke atas.',
                    'Gunakan emel yang sah dan jaga kata laluan anda. Anda bertanggungjawab atas apa yang dibuat melalui akaun anda.',
                    'Satu akaun untuk seorang. Jangan menyamar sebagai orang lain.',
                ]
            },
            {
                title: 'Kandungan yang anda kongsi', items: [
                    'Kongsi hanya siaran yang awam atau yang anda berhak kongsi. Siaran asal kekal milik penciptanya; Bukuresipi menyimpan pautan dan maklumat yang dibaca daripadanya untuk anda.',
                    'Resipi, nota, ulasan dan gambar anda kekal milik anda. Anda membenarkan kami menyimpan, memproses dan menunjukkannya kepada anda, keluarga anda, atau komuniti, mengikut pilihan anda.',
                ]
            },
            {
                title: 'Peraturan', paras: ['Jangan gunakan Bukuresipi untuk:'], items: [
                    'spam, iklan, atau ulasan dan penilaian palsu;',
                    'kandungan yang menghina, lucah, membenci, mengganggu, atau menyalahi undang-undang;',
                    'maklumat palsu tentang kedai, termasuk dakwaan halal palsu;',
                    'bot, mengikis data, memintas had, atau menyerang perkhidmatan.',
                ]
            },
            {
                title: 'Kawalan kandungan', paras: [
                    'Kami boleh menyembunyikan atau membuang kandungan, dan menggantung atau menutup akaun, yang melanggar terma ini. Anda boleh melaporkan ulasan dan resipi dalam aplikasi.',
                ]
            },
            {
                title: 'Ketepatan maklumat', items: [
                    'Resipi dan butiran kedai dibaca secara automatik (AI) daripada siaran, dan boleh salah atau tidak lengkap. Semak sebelum memasak atau pergi.',
                    'Senarai alahan hanya meliputi bahan yang dikenal pasti. Tiada senarai bermakna "tidak diketahui", bukan "bebas alahan". Jika anda ada alahan, semak sendiri setiap bahan.',
                    'Lokasi, alamat dan cawangan kedai boleh salah atau lapuk.',
                ]
            },
            {
                title: 'Maklumat halal (penafian)', items: [
                    'Bukuresipi bukan badan pensijilan halal, dan tidak mengesahkan status halal mana-mana kedai atau makanan.',
                    '"Kata halal" ialah petikan daripada hantaran atau laman kedai itu sendiri, dengan pautannya. Ia bukan pensijilan.',
                    '"Halal JAKIM" bermaksud kami menjumpai premis itu dalam direktori halal awam JAKIM (halal.gov.my), dengan tarikh tamat sijilnya dan tarikh kami menyemaknya. Padanan dibuat secara automatik dan boleh salah, dan status sijil boleh berubah selepas kami menyemaknya.',
                    'Sijil halal JAKIM diberi kepada setiap premis secara berasingan. Jenama yang ada premis bersijil tidak bermakna setiap cawangannya bersijil.',
                    'Tiada maklumat halal tidak bermakna kedai itu tidak halal: mungkin kami tidak menjumpainya.',
                    'Sebelum bergantung padanya, semak di pautan JAKIM dan sijil yang dipamerkan di premis.',
                ]
            },
            {
                title: 'Perkhidmatan', items: [
                    'Bukuresipi percuma. Aplikasi menunjukkan iklan di halaman Utama, ditanda "Iklan", untuk menampung kos. Kami mungkin menawarkan pelan berbayar tanpa iklan pada masa hadapan.',
                    'Kami boleh menukar, menghadkan atau menghentikan ciri. Ada had harian (contohnya bilangan kongsian sehari).',
                ]
            },
            {
                title: 'Menamatkan', paras: [
                    'Anda boleh memadam akaun anda pada bila-bila masa dalam aplikasi atau di halaman Padam akaun. Kami boleh menutup akaun yang melanggar terma ini.',
                ]
            },
            {
                title: 'Tanggungjawab', paras: [
                    'Bukuresipi disediakan "seadanya". Setakat yang dibenarkan undang-undang, kami tidak bertanggungjawab atas kerugian tidak langsung daripada penggunaannya, termasuk maklumat yang salah. Tiada apa-apa dalam terma ini menghadkan hak anda di bawah Akta Perlindungan Pengguna 1999 atau undang-undang lain yang tidak boleh diketepikan.',
                ]
            },
            {
                title: 'Undang-undang', paras: [
                    'Terma ini tertakluk kepada undang-undang Malaysia.',
                ]
            },
            {
                title: 'Perubahan dan hubungi kami', paras: [
                    'Jika terma ini berubah, kami kemas kini tarikh di atas, dan memaklumkan dalam aplikasi untuk perubahan besar.',
                    'Soalan: hafiz@hafizbahtiar.com',
                ]
            },
        ],
        deleteLink: 'Padam akaun',
        back: 'Kembali ke laman utama',
    },
    privacy: {
        title: 'Dasar Privasi - Bukuresipi',
        description: 'Data yang Bukuresipi kumpul, untuk apa, siapa yang memprosesnya, dan cara memadamnya.',
        heading: 'Dasar Privasi',
        updated: 'Dikemas kini 14 Disember 2026',
        intro: 'Bukuresipi menyimpan resipi dan kedai makan yang anda kongsi dari media sosial. Halaman ini menerangkan data yang kami kumpul, kenapa, dan cara memadamnya. Kami tidak menjual data anda. Aplikasi menunjukkan iklan daripada Google AdMob (lihat di bawah). Pengguna data di bawah Akta Perlindungan Data Peribadi 2010 ialah Tri Digital Niaga (SSM 202603244841), Kuala Lumpur.',
        sections: [
            {
                title: 'Data yang kami kumpul', items: [
                    'Akaun: emel, kata laluan (disimpan sebagai cincangan bcrypt, bukan teks asal), nama yang anda tetapkan, dan bahasa aplikasi.',
                    'Log masuk dengan Google: ID akaun Google, emel dan nama anda. Tiada gambar profil, kenalan atau data lain.',
                    'Apa yang anda kongsi: pautan siaran, tangkapan skrin, dan teks yang kami baca daripadanya (kapsyen, keterangan halaman).',
                    'Kandungan anda: resipi, kedai simpanan, nota, senarai beli-belah, penilaian, ulasan, undi, laporan, dan pin peta yang anda letak.',
                    'Gambar profil: hanya jika anda menambahnya. Keluarga anda melihatnya, dan pengguna lain yang log masuk melihatnya di simpanan Semua orang anda yang tidak tanpa nama (lihat "Untuk apa").',
                    'Resit: gambar resit kedai makan yang anda tambah, dan apa yang kami baca daripadanya (kedai, alamat, tarikh dan masa, jumlah, serta nama, kuantiti dan harga setiap item). Gambar dipadam sebaik anda menyimpan resit, atau selepas 30 hari jika tidak disimpan. Nombor kad dan nama orang tidak pernah dibaca atau disimpan. Ringkasan perbelanjaan anda hanya ditunjukkan kepada anda, bukan kepada keluarga.',
                    'Passkey: jika anda menambah passkey, kami menyimpan ID kelayakan, kunci awam, nama passkey dan maklumat teknikal untuk log masuk.',
                    'Butiran e-Invois yang anda simpan untuk disalin ke borang peniaga disimpan pada peranti anda. Maklumat yang anda masukkan di laman peniaga dihantar kepada peniaga.',
                    'Peranti yang log masuk: nama dan model peranti, versi Android dan aplikasi, dan bandar anggaran daripada alamat IP (untuk halaman "Peranti log masuk").',
                    'Gambar hidangan (Snap hidangan): dihantar untuk menamakan hidangan dan menganggar kalori, kemudian tidak disimpan. Hidangan, masa dan kalori yang anda simpan kekal dalam akaun anda.',
                    'Bahagi bil: nama yang anda taip untuk orang yang berkongsi resit. Mereka tidak perlu akaun; nama itu dipadam bersama resit.',
                    'Token notifikasi (Firebase), untuk menghantar notifikasi kepada telefon anda.',
                    'Penggunaan aplikasi (Google Analytics for Firebase): skrin yang dibuka, model dan versi peranti, serta ID pemasangan aplikasi. Tiada emel, resipi atau kedai anda.',
                    'Iklan (Google AdMob): ID pengiklanan peranti, maklumat peranti dan aplikasi, serta interaksi dengan iklan, untuk menunjukkan dan mengukur iklan. Di tempat yang undang-undang memerlukannya, aplikasi meminta persetujuan anda dahulu (Google UMP). Anda boleh menetapkan semula atau memadam ID pengiklanan dalam tetapan Android.',
                    'Dengan izin anda, Utama dan Peta menggunakan lokasi untuk mencari kedai makan dan pasar berdekatan serta menunjukkan jarak. Untuk carian yang anda hantar, kami simpan kata carian, bilangan hasil dan kawasan (dibundarkan kira-kira 1 km) selama 90 hari, untuk mengetahui kedai yang perlu ditambah.',
                    'Jika anda pernah mendaftar untuk menguji aplikasi, kami menerima alamat e-mel yang anda masukkan.',
                ]
            },
            {
                title: 'Untuk apa', items: [
                    'Menjadikan siaran yang anda kongsi resipi atau kedai makan, dan menunjukkannya kepada anda.',
                    'Log masuk, keselamatan akaun (contohnya amaran log masuk baharu), dan emel akaun (sahkan emel, set semula kata laluan).',
                    'Berkongsi dengan keluarga anda: ahli keluarga melihat nama anda, kedai dan resipi yang anda tidak tanda "Hanya saya". Emel anda tidak pernah ditunjukkan kepada pengguna lain.',
                    'Resipi yang anda terbitkan kepada komuniti, dan ulasan anda, boleh dilihat oleh pengguna lain bersama nama anda. Jika anda pilih "tanpa nama", ulasan menunjukkan nama yang disembunyikan (contohnya sa***h).',
                    'Setiap tempat yang anda simpan ada tahap: Semua orang, Keluarga atau Saya sahaja. Simpanan Semua orang menunjukkan nama, gambar profil dan nota anda pada tempat itu kepada pengguna lain yang log masuk. Jika anda pilih "tanpa nama", mereka hanya nampak nama yang disembunyikan (contohnya sa***h) dan tiada gambar. Keluarga dan Saya sahaja tidak menunjukkan apa-apa kepada pengguna di luar keluarga anda. Pengguna lain boleh melaporkan nota anda; pemilik aplikasi (pengendali Bukuresipi) boleh melihat nama sebenar semasa mengendalikan laporan dan boleh menyembunyikan nota.',
                ]
            },
            {
                title: 'Siapa yang memproses data', paras: [
                    'Kami menggunakan perkhidmatan ini untuk menjalankan Bukuresipi. Mereka menerima hanya apa yang perlu untuk tugas mereka. Kebanyakannya memproses data di luar Malaysia (contohnya Cloudflare, Google, Command Code dan Resend), di bawah perjanjian dan langkah keselamatan mereka sendiri:',
                ], items: [
                    'Cloudflare: pelayan, pangkalan data, storan gambar, dan Workers AI yang menyemak teks siaran dan tangkapan skrin.',
                    'Command Code (model DeepSeek): membaca teks siaran untuk mengeluarkan resipi atau butiran kedai, dan membaca tangkapan skrin, gambar resit dan gambar hidangan.',
                    'Google Firebase: menghantar notifikasi dan mengukur penggunaan aplikasi. Google Sign-In: log masuk dengan Google.',
                    'Google AdMob: memilih dan menunjukkan iklan di halaman Utama. Kami tidak menghantar data akaun, resipi, kedai atau lokasi anda kepada AdMob. Cara Google menggunakan data: https://policies.google.com/technologies/partner-sites',
                    'Direktori halal JAKIM (halal.gov.my): menerima nama dan negeri kedai sahaja, untuk mencari sijil halalnya. Tiada data anda.',
                    'Resend: menghantar emel akaun.',
                    'OpenStreetMap (Nominatim, Overpass), Photon, HERE dan Parallel: mencari lokasi kedai daripada nama dan alamatnya. Apabila carian peta menemui sedikit hasil, Photon menerima kata carian dan titik peta.',
                    'Amazon Location Service (GrabMaps): mencari lokasi kedai daripada nama dan kawasannya.',
                    'TinyFish: carian web dan bacaan halaman untuk alamat dan cawangan kedai. Menerima nama dan kawasan kedai sahaja, tiada data anda.',
                ]
            },
            {
                title: 'Simpanan dan pemadaman', items: [
                    'Data anda disimpan selagi akaun anda wujud. Setiap log masuk tamat selepas 30 hari, kemudian anda log masuk semula.',
                    'Anda boleh padam akaun dalam aplikasi (Akaun > Padam akaun) atau di halaman Padam akaun. Ini memadam akaun, tangkapan skrin, resit, gambar profil, resipi, kedai simpanan, penilaian, ulasan, carian dan peranti anda serta-merta.',
                    'Yang kekal: maklumat kedai makan awam (nama, alamat, lokasi) yang dikongsi semua pengguna, dan gambar kecil siaran awam. Ia tidak dikaitkan dengan anda lagi.',
                ]
            },
            {
                title: 'Keselamatan', items: [
                    'Semua sambungan menggunakan HTTPS. Kata laluan disimpan sebagai cincangan, dan pautan emel sekali guna.',
                    'Tangkapan skrin dan gambar resit anda disimpan secara peribadi; hanya anda (dan keluarga anda, bagi tangkapan skrin kedai yang dikongsi) boleh melihatnya.',
                    'Jika berlaku kebocoran data yang mungkin memudaratkan anda, kami memaklumkan Pesuruhjaya Perlindungan Data Peribadi dan anda secepat mungkin, seperti yang dikehendaki undang-undang.',
                ]
            },
            {
                title: 'Kanak-kanak', paras: [
                    'Bukuresipi bukan untuk kanak-kanak di bawah 13 tahun, dan kami tidak sengaja mengumpul data mereka.',
                ]
            },
            {
                title: 'Hak anda', paras: [
                    'Di bawah Akta Perlindungan Data Peribadi 2010, anda boleh meminta salinan, pembetulan atau pemadaman data anda. Kebanyakannya boleh dibuat dalam aplikasi; untuk yang lain, emel kami.',
                ]
            },
            {
                title: 'Hubungi kami', paras: [
                    'Soalan atau permintaan tentang data anda: hafiz@hafizbahtiar.com',
                    'Jika dasar ini berubah, kami kemas kini tarikh di atas, dan memaklumkan dalam aplikasi untuk perubahan besar.',
                ]
            },
        ],
        deleteLink: 'Padam akaun',
        back: 'Kembali ke laman utama',
    },
    credits: {
        title: 'Penghargaan - Bukuresipi',
        description: 'Untuk siapa Bukuresipi dibina, dan sumber terbuka serta perkhidmatan yang menjadikannya mungkin.',
        dedicationKicker: 'Untuk isteri tercinta',
        dedication: [
            'Saya bina Bukuresipi untuk isteri saya, supaya setiap resipi dan kedai makan yang dia suka ada satu tempat, dan tidak hilang dalam skrol.',
            'Kini ia untuk semua. Kalau ia berguna untuk anda juga, itu hadiah kedua yang sangat saya hargai.',
        ],
        thanksTitle: 'Terima kasih',
        thanksText: 'Bukuresipi berdiri atas kerja ramai orang. Peta, data tempat dan alat ini dikongsi secara terbuka atau disediakan oleh:',
        groups: [
            {
                title: 'Peta', items: [
                    { name: 'OpenStreetMap contributors', detail: 'Data peta, ODbL.', url: 'https://www.openstreetmap.org/copyright' },
                    { name: 'OpenFreeMap', detail: 'Jubin peta dan gaya Liberty.', url: 'https://openfreemap.org' },
                    { name: 'OpenMapTiles', detail: 'Skema data peta.', url: 'https://openmaptiles.org' },
                    { name: 'MapLibre', detail: 'Pemapar peta, BSD.', url: 'https://maplibre.org' },
                ]
            },
            {
                title: 'Data tempat dan alamat', items: [
                    { name: 'Overture Maps', detail: 'Data tempat, CDLA-Permissive-2.0.', url: 'https://overturemaps.org' },
                    { name: 'Nominatim', detail: 'Alamat ke lokasi, dari OpenStreetMap.', url: 'https://nominatim.org' },
                    { name: 'Photon', detail: 'Alamat ke lokasi.', url: 'https://photon.komoot.io' },
                    { name: 'HERE', detail: 'Mencari kedai mengikut nama.', url: 'https://www.here.com' },
                    { name: 'Parallel', detail: 'Carian web untuk alamat cawangan.', url: 'https://parallel.ai' },
                    { name: 'TinyFish', detail: 'Carian web dan bacaan halaman.', url: 'https://www.tinyfish.ai' },
                    { name: 'GrabMaps (Amazon Location Service)', detail: 'Mencari kedai mengikut nama.', url: 'https://aws.amazon.com/location/' },
                    { name: 'malaysia-postcodes', detail: 'Poskod, bandar dan negeri, MIT.', url: 'https://github.com/AsyrafHussin/npm-malaysia-postcodes' },
                    { name: 'Direktori Halal Malaysia (JAKIM)', detail: 'Sijil halal premis, daripada direktori awam. Bukan pengesahan oleh JAKIM.', url: 'https://www.halal.gov.my' },
                ]
            },
            {
                title: 'Dibina dengan', items: [
                    { name: 'Flutter', detail: 'Aplikasi, BSD.', url: 'https://flutter.dev' },
                    { name: 'Cloudflare', detail: 'Workers, D1, R2 dan Workers AI.', url: 'https://www.cloudflare.com' },
                    { name: 'DeepSeek (melalui Command Code)', detail: 'AI yang membaca siaran, tangkapan skrin, resit dan gambar hidangan.', url: 'https://commandcode.ai' },
                    { name: 'Hono', detail: 'API, MIT.', url: 'https://hono.dev' },
                    { name: 'Drizzle ORM', detail: 'Pangkalan data, Apache-2.0.', url: 'https://orm.drizzle.team' },
                    { name: 'Astro', detail: 'Laman web ini, MIT.', url: 'https://astro.build' },
                    { name: 'three.js', detail: 'Adegan 3D laman ini, MIT.', url: 'https://threejs.org' },
                    { name: 'Google Fonts', detail: 'Familjen Grotesk, Caveat dan Kalam, SIL Open Font License.', url: 'https://fonts.google.com' },
                ]
            },
        ],
        testers: 'Dan terima kasih kepada setiap tester yang mencuba aplikasi ini sebelum orang lain.',
        maker: 'Bukuresipi dibangunkan oleh Tri Digital Niaga (SSM 202603244841), Kuala Lumpur.',
        back: 'Kembali ke laman utama',
    },
    auth: {
        backHome: 'Ke laman utama',
        missing: 'Pautan ini tidak lengkap. Buka semula pautan daripada emel anda.',
        expired: 'Pautan ini sudah tamat atau telah digunakan.',
        rate: 'Terlalu banyak cubaan. Cuba lagi dalam seminit.',
        network: 'Tidak dapat menghubungi Bukuresipi. Semak sambungan internet dan cuba lagi.',
        scriptNote: 'Borang memerlukan JavaScript. Jika borang tidak muncul, aktifkan JavaScript dan buka semula pautan asal.',
        working: 'Sebentar...',
        verify: {
            title: 'Sahkan emel',
            text: 'Tekan butang di bawah untuk mengesahkan emel akaun Bukuresipi anda.',
            button: 'Sahkan emel',
            done: 'Emel anda telah disahkan. Anda boleh kembali ke aplikasi.',
            again: 'Minta pautan pengesahan baharu dari aplikasi Bukuresipi.',
        },
        reset: {
            title: 'Tetapkan kata laluan baharu',
            text: 'Pilih kata laluan baharu untuk akaun Bukuresipi anda.',
            label: 'Kata laluan baharu',
            confirm: 'Sahkan kata laluan',
            show: 'Tunjuk kata laluan',
            strength: 'Kekuatan kata laluan',
            levels: { weak: 'Lemah', fair: 'Sederhana', good: 'Baik', strong: 'Kuat' },
            rules: {
                length: 'Sekurang-kurangnya 8 aksara (wajib)',
                lower: 'Satu huruf kecil',
                upper: 'Satu huruf besar',
                number: 'Satu nombor',
                symbol: 'Satu simbol, seperti ! @ # atau ruang',
                long: '12 aksara atau lebih',
            },
            mismatch: 'Kata laluan tidak sepadan.',
            button: 'Simpan kata laluan',
            weak: 'Gunakan 8 hingga 72 aksara, bukan ruang kosong sahaja.',
            done: 'Kata laluan disimpan. Log masuk di aplikasi dengan kata laluan baharu. Peranti lain telah dilog keluar.',
            again: 'Minta pautan baharu',
        },
        undo: {
            title: 'Bukan saya: batalkan pertukaran emel',
            text: 'Pilih kata laluan baharu. Emel lama anda akan kembali ke akaun, dan semua peranti akan dilog keluar, termasuk sesiapa yang menukarnya.',
            button: 'Batalkan dan simpan kata laluan',
            weak: 'Gunakan 8 hingga 72 aksara, bukan ruang kosong sahaja.',
            done: 'Selesai. Emel anda kembali ke akaun. Log masuk di aplikasi dengan emel ini dan kata laluan baharu.',
            taken: 'Kata laluan disimpan dan semua peranti dilog keluar, tetapi emel lama anda kini digunakan akaun lain. Log masuk dengan {email} dan kata laluan baharu, kemudian tukar emel di aplikasi.',
        },
        forgot: {
            title: 'Lupa kata laluan',
            text: 'Masukkan emel akaun anda. Kami akan hantar pautan untuk tetapkan kata laluan baharu.',
            label: 'Emel',
            button: 'Hantar pautan',
            invalid: 'Masukkan alamat emel yang sah.',
            done: 'Jika emel ini berdaftar, pautan telah dihantar. Semak peti masuk dan folder spam. Pautan sah selama 1 jam.',
        },
        delete: {
            title: 'Padam akaun',
            text: 'Ini memadam akaun Bukuresipi anda serta-merta dan tidak boleh dibatalkan: tempat dan resipi yang disimpan, perkongsian dan tangkapan skrin, penilaian dan ulasan, serta laporan anda. Restoran yang dikongsi oleh pengguna lain kekal. Mendaftar dengan Google? Tetapkan kata laluan dahulu melalui Lupa kata laluan.',
            email: 'Emel',
            password: 'Kata laluan',
            button: 'Padam akaun saya',
            confirm: 'Padam akaun ini selama-lamanya?',
            invalid: 'Masukkan alamat emel yang sah.',
            wrong: 'Emel atau kata laluan salah. Lupa kata laluan? Tetapkan semula dahulu.',
            owner: 'Akaun pemilik tidak boleh dipadam.',
            done: 'Akaun anda telah dipadam. Terima kasih kerana menggunakan Bukuresipi.',
        },
    },
    notFound: { title: 'Halaman tidak dijumpai', text: 'Halaman ini tiada atau telah dipindahkan.', home: 'Ke laman utama' },
    family: {
        title: 'Jemputan keluarga',
        h1: 'Anda dijemput ke keluarga di Bukuresipi',
        lead: "Kongsi resipi, tempat makan dan senarai belanja dengan keluarga. Semak siapa yang boleh melihat simpanan anda apabila menyertai keluarga.",
        steps: [
            ['Sudah ada aplikasi?', 'Buka semula pautan ini dari WhatsApp (atau di mana anda menerimanya). Ia akan dibuka dalam Bukuresipi dan bertanya sama ada anda mahu menyertai.'],
            ['Belum ada?', 'Pasang Bukuresipi, log masuk, kemudian ketik pautan jemputan sekali lagi.'],
        ],
        note: 'Pautan jemputan tamat tempoh selepas 7 hari. Minta pautan baharu daripada pemilik keluarga jika ia tidak berfungsi lagi.',
    },
}

const en: typeof ms = {
    htmlLang: 'en',
    ogLocale: 'en_MY',
    other: { lang: 'ms', label: 'Bahasa Melayu', short: 'BM' },
    nav: { explore: "Explore", how: 'How it works', faq: 'FAQ', get: 'Get the app' },
    home: {
        title: "Bukuresipi | App to save recipes and places to eat",
        description: "Free Android app: save recipes from TikTok, find nearby restaurants and markets, plan family shopping, split bills and track your food budget.",
        ogAlt: 'Bukuresipi: a TikTok recipe copied into an exercise book',
        h1: "Cooking tonight or heading out?",
        lead: "Bukuresipi is a free Android app for saving the recipes and places to eat you find while scrolling. Share a link or screenshot, then find a recipe using what’s in your kitchen or pick a nearby spot on the map.",
        install: 'Get Bukuresipi on Google Play',
        play: 'Google Play',
        notebook: {
            dish: 'Ayam masak merah',
            lines: [
                ['2 whole', ' chickens, cut into 12'],
                ['10', ' dried chillies, soaked'],
                ['3 tbsp', ' tomato sauce'],
            ],
            gap: 'salt: not mentioned in the video',
            place: 'Warung Mak Teh',
            area: 'Kuala Terengganu, 2 branches',
            halal: '"All our food is halal"',
            halalSource: 'quoted from the caption',
        },
        stepsTitle: 'From scroll to saved',
        steps: [
            ['Share', 'Tap Share in TikTok, Instagram, Facebook, YouTube or any website, then pick Bukuresipi.'],
            ['We read it', 'The caption, on-screen text and page details tell us whether it is a recipe or a place to eat.'],
            ['Saved', 'Get a notification when the result is ready. Open Saved to review the recipe or see the places we could locate on the map.'],
        ],
        tourTitle: "Explore Bukuresipi",
        tourNote: "App previews with sample data and maps.",
        tourHint: "Tap the 3D objects, or drag to turn the scene.",
        tour: [
            { id: "01-home", label: "Home", title: "What’s on the menu?", text: "Explore community recipes and nearby places to eat. Search for a dish you’re craving or filter by recipes and restaurants.", steps: [["Explore", "See community recipes and nearby places to eat."], ["Search", "Type the dish you’re craving."], ["Filter", "Show only recipes, or only restaurants."]] },
            { id: "02-saved", label: "Saved", title: "Where did I save that recipe?", text: "Search for a dish or restaurant in one list. Narrow it down to recipes or places with a tap." },
            { id: "04-pantry", label: "Pantry", title: "Chicken, onions and tomatoes?", text: "Enter what you have in the kitchen. See what you can cook now and which ingredients you’re missing for other recipes.", steps: [["Enter", "Add what you have in the kitchen."], ["Cook", "See what you can cook now."], ["Missing", "Check what you still need for other recipes."]] },
            { id: "03-recipe", label: "Recipes", title: "Cooking for two from a recipe for four?", text: "Change the serving count to adjust quantities. Check ingredients, steps and flagged allergens, or write your own recipe and add a photo." },
            { id: "05-shopping", label: "Shopping", title: "Buy just what’s missing", text: "Choose your own list or the family list. Add ingredients from a recipe, skip what’s already in your kitchen and tick items off as you shop." },
            { id: "08-map", label: "Map", title: "What’s close by?", text: "Search the map by dish or restaurant. Check distances to saved places and see which nearby markets are on today when schedules are available." },
            { id: "06-place", label: "Places", title: "Which branch should we visit?", text: "Check the address and get directions to a branch. Read reviews, leave a rating or keep a note about the dish you’d like to try." },
            { id: "07-receipts", label: "Receipts", title: "How much is left in the food budget?", text: "Set a monthly budget and compare spending over 12 months. The yellow line marks the limit you chose." },
            { id: "09-visit", label: "Split bill", title: "Who ordered the iced tea?", text: "Open Split bill on a receipt. Assign dishes to the people who ordered them, divide shared items and send everyone their share. Mark who’s paid." },
        ],
        features: [
            {
                id: 'map',
                title: 'Find places nearby',
                text: "Look up a dish and nearby branches. Home also shows local markets still on today, with closing times when available.",
                steps: [
                    ['Search', 'Type a dish or a shop name. The nearest come first.'],
                    ['Save', 'Tap the place and save it to your book. Its pin comes from the map.'],
                    ['Your map', 'See the saved places and branches we could locate.'],
                ],
            },
            {
                id: 'receipts',
                title: 'Receipts become a record',
                text: "Review your receipt before saving. Split the bill by item when you eat together. For calorie estimates, select what you ate or take a meal photo.",
                steps: [
                    ['Snap', 'Tap + and pick Receipt. One photo is enough.'],
                    ['Check', 'The shop, date, total and items are read for you. Nothing counts until you save, and the photo is deleted.'],
                    ['Spending', 'See what you spend eating out each month and where you go most. Only you see it.'],
                ],
            },
            {
                id: 'family',
                title: 'One book for the family',
                text: "Share recipes, places and a shopping list with your family. Choose “Only me” for private saves.",
                steps: [
                    ['Invite', 'Start a family and send the invite link on WhatsApp. The link lasts 7 days.'],
                    ['Join', 'They open the link and join. A family has up to 3 people.'],
                    ['Share', 'Their places show on your map with the face of who saved them. Pick "Only me" for the private ones.'],
                ],
            },
            {
                id: 'shopping',
                title: 'Shopping list and badges',
                text: "Add missing ingredients to your own list or your family’s. Earn private badges as you save recipes, places and receipts.",
                steps: [
                    ['Add', 'On a recipe, tap Add to list. The same ingredient from other recipes is added up.'],
                    ['Tick', 'Tick items off as you shop, then clear the bought ones in one go.'],
                    ['Badges', 'Save places, recipes and receipts to climb from Bronze to Diamond. Only you see them.'],
                ],
            },
        ],
        honestTitle: "Check the details",
        honestLead: "Automatic results can be incomplete. Check quantities and allergen information against the source and correct receipt details before saving.",
        honest: [
            ["Restaurant locations", "If an address can’t be located, the place can stay in Saved without a map pin."],
            ["Halal by branch", "Quotes from posts appear separately from JAKIM certificate details. Check the certificate at the outlet you visit."],
            ["Calorie estimates", "Portion sizes and preparation affect calorie estimates. Review the dishes before logging them."],
        ],
        worksWith: 'Works with',
        platforms: ['TikTok', 'Instagram', 'Facebook', 'YouTube', 'Google Maps', 'Recipe websites', 'Screenshots'],
        faqTitle: 'Frequently asked questions',
        faq: [
            ["What is Bukuresipi?", "Bukuresipi is a free Android app from Malaysia. Share a TikTok, Instagram, Facebook or YouTube link, and the app saves it as a recipe with ingredients and steps, or as a place to eat on your map. It also has a family shopping list, bill splitting and a food budget. Bukuresipi is made by Tri Digital Niaga, Kuala Lumpur."],
            ["Can I add my own recipes?", "Yes. Write down the ingredients and steps, add a photo and choose who can see the recipe. Choose “Only me” to keep it private."],
            ["How do I log calories?", "Take a meal photo or select what you ate from a receipt. Check the dishes and portions, then compare your estimated calories with a daily target you set."],
            ["Can I request an e-Invoice?", "If your receipt has an e-Invoice QR code, scan it and check the web address before opening the merchant’s link. Complete the request on their website."],
            ["How do I manage my account?", "Sign in with email or Google. You can add a passkey on supported devices, check your device list and sign out of other sessions."],
            ["Are there usage limits?", "Daily limits apply to shared posts, receipt scans and meal photos. You can still open your saved items after reaching a limit."],
            ['What can I share?', 'Links from TikTok, Instagram, Facebook, YouTube, Google Maps and recipe websites, or a screenshot from any app.'],
            ['Is the halal information verified?', 'Bukuresipi shows two separate things: what the restaurant or post itself says, with its source; and, when found, the premises in JAKIM\'s public halal directory, with the certificate\'s expiry date and a link to check it yourself. We are not a certification body, and the data can be out of date. Check the halal certificate displayed at the premises.'],
            ['What if a post is incomplete?', 'If a recipe was found, review it and fill in any gaps. If the link could not be read, try sharing a screenshot.'],
            ['Where can I download Bukuresipi?', 'Bukuresipi is available for Android. Use the Google Play button on this page to install it.'],
            ['Is there an iPhone version?', "Not for now. An iPhone version needs a paid Apple developer account, so we'll start once we have a sponsor."],
            ['Is Bukuresipi free?', 'Yes. The app is free, with ads on the Home page to help cover its costs.'],
            ['Is it for Malaysian recipes only?', 'No. You can save many kinds of recipes, including Malaysian lauk, cakes, kuih, desserts or drinks, in Malay or English.'],
            ['Which languages are supported?', 'Malay and English. Recipes stay in the language of the original post. You can also choose a light or dark theme in Settings.'],
        ],
        ctaTitle: "Try it with a favourite recipe",
        ctaText: 'Install Bukuresipi from Google Play. Open a favourite recipe, tap Share and choose Bukuresipi.',
        footer: "Recipes and places to eat from social media, kept in one place.",
        footerTop: 'Back to top',
        footerDelete: 'Delete account',
        footerCredits: 'Credits',
        footerPrivacy: 'Privacy',
        footerTerms: 'Terms',
    },
    terms: {
        title: 'Terms of Use - Bukuresipi',
        description: 'The rules for using Bukuresipi: your account, what you share, how accurate the information is, and liability.',
        heading: 'Terms of Use',
        updated: 'Updated 21 November 2026',
        intro: 'Bukuresipi is run by Tri Digital Niaga (SSM 202603244841), Kuala Lumpur, Malaysia. By using the app or this website you agree to these terms. How we handle your data is in the Privacy Policy.',
        sections: [
            {
                title: 'Your account', items: [
                    'You must be 13 or older.',
                    'Use a real email and keep your password safe. You are responsible for what is done with your account.',
                    'One account per person. Do not pretend to be someone else.',
                ]
            },
            {
                title: 'What you share', items: [
                    'Share only posts that are public or that you have the right to share. The original post stays its creator\'s; Bukuresipi keeps the link and what it reads from it for you.',
                    'Your recipes, notes, reviews and photos stay yours. You let us store, process and show them to you, your family, or the community, as you choose.',
                ]
            },
            {
                title: 'Rules', paras: ['Do not use Bukuresipi for:'], items: [
                    'spam, advertising, or fake reviews and ratings;',
                    'insulting, sexual, hateful, harassing or illegal content;',
                    'false information about a restaurant, including false halal claims;',
                    'bots, scraping, getting around limits, or attacking the service.',
                ]
            },
            {
                title: 'Moderation', paras: [
                    'We may hide or remove content, and suspend or close accounts, that break these terms. You can report reviews and recipes in the app.',
                ]
            },
            {
                title: 'Accuracy', items: [
                    'Recipes and restaurant details are read automatically (by AI) from posts, and can be wrong or incomplete. Check before you cook or go.',
                    'The allergen list only covers the ingredients we recognised. No list means "unknown", not "allergen free". If you have an allergy, check every ingredient yourself.',
                    'Restaurant locations, addresses and branches can be wrong or out of date.',
                ]
            },
            {
                title: 'Halal information (disclaimer)', items: [
                    'Bukuresipi is not a halal certification body, and does not certify any restaurant or food as halal.',
                    '"Says halal" is a quote from the post or the restaurant\'s own page, with its link. It is not certification.',
                    '"JAKIM halal" means we found the premises in JAKIM\'s public halal directory (halal.gov.my), with its certificate\'s expiry date and the date we checked. The match is made automatically and can be wrong, and a certificate\'s status can change after we check it.',
                    'JAKIM certifies each premises separately. A brand with certified outlets does not mean every branch is certified.',
                    'No halal information does not mean a restaurant is not halal: we may not have found it.',
                    'Before relying on it, check JAKIM\'s link and the certificate displayed at the premises.',
                ]
            },
            {
                title: 'The service', items: [
                    'Bukuresipi is free. The app shows ads on the Home page, marked "Ad", to cover its costs. We may offer a paid plan without ads in the future.',
                    'We may change, limit or stop features. There are daily limits (for example shares per day).',
                ]
            },
            {
                title: 'Ending', paras: [
                    'You can delete your account at any time in the app or on the Delete account page. We may close accounts that break these terms.',
                ]
            },
            {
                title: 'Liability', paras: [
                    'Bukuresipi is provided "as is". As far as the law allows, we are not liable for indirect loss from using it, including wrong information. Nothing in these terms limits your rights under Malaysia\'s Consumer Protection Act 1999 or other law that cannot be set aside.',
                ]
            },
            {
                title: 'Law', paras: [
                    'These terms are governed by the laws of Malaysia.',
                ]
            },
            {
                title: 'Changes and contact', paras: [
                    'If these terms change, we update the date above, and tell you in the app for a big change.',
                    'Questions: hafiz@hafizbahtiar.com',
                ]
            },
        ],
        deleteLink: 'Delete account',
        back: 'Back to home',
    },
    privacy: {
        title: 'Privacy Policy - Bukuresipi',
        description: 'What data Bukuresipi collects, what for, who processes it, and how to delete it.',
        heading: 'Privacy Policy',
        updated: 'Updated 14 December 2026',
        intro: 'Bukuresipi saves the recipes and places to eat you share from social media. This page explains what data we collect, why, and how to delete it. We do not sell your data. The app shows ads from Google AdMob (see below). The data user under Malaysia\'s Personal Data Protection Act 2010 is Tri Digital Niaga (SSM 202603244841), Kuala Lumpur.',
        sections: [
            {
                title: 'What we collect', items: [
                    'Account: your email, password (stored as a bcrypt hash, never as text), the name you set, and the app language.',
                    'Sign in with Google: your Google account ID, email and name. No profile photo, contacts or anything else.',
                    'What you share: post links, screenshots, and the text we read from them (captions, page descriptions).',
                    'Your content: recipes, saved places, notes, shopping lists, ratings, reviews, votes, reports, and map pins you place.',
                    'Profile photo: only if you add one. Your family sees it, and so do other signed-in users on your non-anonymous Everyone saves (see "What we use it for").',
                    'Receipts: the photo of a restaurant receipt you add, and what we read from it (shop, address, date and time, total, and each item\'s name, quantity and price). The photo is deleted once you save the receipt, or after 30 days if you don\'t. Card numbers and the names of people are never read or stored. Your spending summary is shown only to you, never to your family.',
                    'Passkeys: if you add a passkey, we store its credential ID, public key, name and technical details used for sign-in.',
                    'The e-Invoice details you save for copying into merchant forms are stored on your device. Details you submit on a merchant’s site go to that merchant.',
                    'Signed-in devices: device name and model, Android and app version, and an approximate city from your IP address (for the "Signed-in devices" page).',
                    'Meal photos (Snap a meal): sent to name the dishes and estimate calories, then not kept. The meals, times and calories you save stay in your account.',
                    'Split bill: the names you type for the people sharing a receipt. They need no account; the names are deleted with the receipt.',
                    'A notification token (Firebase), to send notifications to your phone.',
                    'App usage (Google Analytics for Firebase): the screens you open, device model and version, and an app install ID. Not your email, recipes or places.',
                    'Ads (Google AdMob): the device\'s advertising ID, device and app information, and interactions with ads, to show and measure ads. Where the law requires it, the app asks for your consent first (Google UMP). You can reset or delete the advertising ID in Android settings.',
                    'With your permission, Home and Map use your location to find nearby restaurants and markets and show distances. For a search you submit we keep the words, the number of results and the area rounded to about 1 km for 90 days, to learn which places to add.',
                    'If you previously signed up to test the app, we received the email address you entered.',
                ]
            },
            {
                title: 'What we use it for', items: [
                    'Turning the posts you share into recipes or places to eat, and showing them to you.',
                    'Sign-in, account security (for example new sign-in alerts), and account emails (confirm email, reset password).',
                    'Sharing with your family: members see your name, and the places and recipes you did not mark "Only me". Your email is never shown to other users.',
                    'Recipes you publish to the community, and your reviews, can be seen by other users with your name. If you choose "anonymous", a review shows a masked name (for example sa***h) instead.',
                    'Every place you save has a level: Everyone, Family or Only me. An Everyone save shows your name, profile photo and note on that place to other signed-in users. If you choose "anonymous", they see only a masked name (for example sa***h) and no photo. Family and Only me show nothing to people outside your family. Other users can report your note; the app\'s owner (the operator of Bukuresipi) can see real names when handling reports and can hide a note.',
                ]
            },
            {
                title: 'Who processes data', paras: [
                    'We use these services to run Bukuresipi. Each gets only what its job needs. Most of them process data outside Malaysia (for example Cloudflare, Google, Command Code and Resend), under their own agreements and safeguards:',
                ], items: [
                    'Cloudflare: servers, database, image storage, and Workers AI, which checks the text of posts and screenshots.',
                    'Command Code (DeepSeek models): reads post text to pull out a recipe or a restaurant\'s details, and reads screenshots, receipt photos and meal photos.',
                    'Google Firebase: sends notifications and measures app usage. Google Sign-In: signing in with Google.',
                    'Google AdMob: chooses and shows the ads on the Home page. We send AdMob none of your account data, recipes, places or location. How Google uses data: https://policies.google.com/technologies/partner-sites',
                    'JAKIM\'s halal directory (halal.gov.my): gets a restaurant\'s name and state only, to find its halal certificate. None of your data.',
                    'Resend: sends account emails.',
                    'OpenStreetMap (Nominatim, Overpass), Photon, HERE and Parallel: find a restaurant\'s location from its name and address. When a map search finds few results, Photon gets the search words and the map point.',
                    'Amazon Location Service (GrabMaps): find a restaurant\'s location from its name and area.',
                    'TinyFish: web search and page reading for a restaurant\'s address and branches. Gets the restaurant\'s name and area only, none of your data.',
                ]
            },
            {
                title: 'Keeping and deleting', items: [
                    'Your data is kept while your account exists. Each sign-in ends after 30 days, then you sign in again.',
                    'You can delete your account in the app (Account > Delete account) or on the Delete account page. This deletes your account, screenshots, receipts, profile photo, recipes, saved places, ratings, reviews, searches and devices at once.',
                    'What stays: public restaurant details (name, address, location) shared by all users, and thumbnails of public posts. They are no longer linked to you.',
                ]
            },
            {
                title: 'Security', items: [
                    'Every connection uses HTTPS. Passwords are stored as hashes, and email links work once.',
                    'Your screenshots and receipt photos are stored privately; only you (and your family, for a shared place\'s screenshot) can see them.',
                    'If a data breach is likely to harm you, we tell the Personal Data Protection Commissioner and you as soon as we can, as the law requires.',
                ]
            },
            {
                title: 'Children', paras: [
                    'Bukuresipi is not for children under 13, and we do not knowingly collect their data.',
                ]
            },
            {
                title: 'Your rights', paras: [
                    'Under Malaysia\'s Personal Data Protection Act 2010, you can ask for a copy of your data, a correction, or its deletion. Most of this can be done in the app; for anything else, email us.',
                ]
            },
            {
                title: 'Contact us', paras: [
                    'Questions or requests about your data: hafiz@hafizbahtiar.com',
                    'If this policy changes, we update the date above, and tell you in the app for a big change.',
                ]
            },
        ],
        deleteLink: 'Delete account',
        back: 'Back to home',
    },
    credits: {
        title: 'Credits - Bukuresipi',
        description: 'Who Bukuresipi was built for, and the open sources and services that make it possible.',
        dedicationKicker: 'For my lovely wife',
        dedication: [
            'I built Bukuresipi for my wife, so every recipe and food spot she loves has one place, instead of getting lost in the scroll.',
            "Now it's for everyone. If it's useful to you too, that's a second gift I truly appreciate.",
        ],
        thanksTitle: 'Thank you',
        thanksText: 'Bukuresipi stands on the work of many people. The maps, place data and tools are shared openly or provided by:',
        groups: [
            {
                title: 'Map', items: [
                    { name: 'OpenStreetMap contributors', detail: 'Map data, ODbL.', url: 'https://www.openstreetmap.org/copyright' },
                    { name: 'OpenFreeMap', detail: 'Map tiles and the Liberty style.', url: 'https://openfreemap.org' },
                    { name: 'OpenMapTiles', detail: 'Map data schema.', url: 'https://openmaptiles.org' },
                    { name: 'MapLibre', detail: 'Map renderer, BSD.', url: 'https://maplibre.org' },
                ]
            },
            {
                title: 'Place data and addresses', items: [
                    { name: 'Overture Maps', detail: 'Place data, CDLA-Permissive-2.0.', url: 'https://overturemaps.org' },
                    { name: 'Nominatim', detail: 'Address to location, from OpenStreetMap.', url: 'https://nominatim.org' },
                    { name: 'Photon', detail: 'Address to location.', url: 'https://photon.komoot.io' },
                    { name: 'HERE', detail: 'Finding shops by name.', url: 'https://www.here.com' },
                    { name: 'Parallel', detail: 'Web search for branch addresses.', url: 'https://parallel.ai' },
                    { name: 'TinyFish', detail: 'Web search and page reading.', url: 'https://www.tinyfish.ai' },
                    { name: 'GrabMaps (Amazon Location Service)', detail: 'Finding shops by name.', url: 'https://aws.amazon.com/location/' },
                    { name: 'malaysia-postcodes', detail: 'Postcodes, towns and states, MIT.', url: 'https://github.com/AsyrafHussin/npm-malaysia-postcodes' },
                    { name: 'Halal Malaysia directory (JAKIM)', detail: 'Premises halal certificates, from the public directory. Not an endorsement by JAKIM.', url: 'https://www.halal.gov.my' },
                ]
            },
            {
                title: 'Built with', items: [
                    { name: 'Flutter', detail: 'The app, BSD.', url: 'https://flutter.dev' },
                    { name: 'Cloudflare', detail: 'Workers, D1, R2 and Workers AI.', url: 'https://www.cloudflare.com' },
                    { name: 'DeepSeek (via Command Code)', detail: 'The AI that reads posts, screenshots, receipts and meal photos.', url: 'https://commandcode.ai' },
                    { name: 'Hono', detail: 'The API, MIT.', url: 'https://hono.dev' },
                    { name: 'Drizzle ORM', detail: 'Database, Apache-2.0.', url: 'https://orm.drizzle.team' },
                    { name: 'Astro', detail: 'This website, MIT.', url: 'https://astro.build' },
                    { name: 'three.js', detail: 'This site’s 3D scene, MIT.', url: 'https://threejs.org' },
                    { name: 'Google Fonts', detail: 'Familjen Grotesk, Caveat and Kalam, SIL Open Font License.', url: 'https://fonts.google.com' },
                ]
            },
        ],
        testers: 'And thank you to every tester who tried the app before anyone else.',
        maker: 'Bukuresipi is made by Tri Digital Niaga (SSM 202603244841), Kuala Lumpur.',
        back: 'Back to the home page',
    },
    auth: {
        backHome: 'Go to the home page',
        missing: 'This link is incomplete. Open the link from your email again.',
        expired: 'This link has expired or was already used.',
        rate: 'Too many tries. Try again in a minute.',
        network: 'Could not reach Bukuresipi. Check your internet connection and try again.',
        scriptNote: 'This form needs JavaScript. If it does not appear, enable JavaScript and reopen the original link.',
        working: 'One moment...',
        verify: {
            title: 'Confirm your email',
            text: 'Press the button below to confirm the email for your Bukuresipi account.',
            button: 'Confirm email',
            done: 'Your email is confirmed. You can go back to the app.',
            again: 'Ask for a new confirmation link in the Bukuresipi app.',
        },
        reset: {
            title: 'Set a new password',
            text: 'Choose a new password for your Bukuresipi account.',
            label: 'New password',
            confirm: 'Confirm password',
            show: 'Show passwords',
            strength: 'Password strength',
            levels: { weak: 'Weak', fair: 'Fair', good: 'Good', strong: 'Strong' },
            rules: {
                length: 'At least 8 characters (required)',
                lower: 'A lowercase letter',
                upper: 'An uppercase letter',
                number: 'A number',
                symbol: 'A symbol, like ! @ # or a space',
                long: '12 characters or more',
            },
            mismatch: 'The passwords do not match.',
            button: 'Save password',
            weak: 'Use 8 to 72 characters, not only spaces.',
            done: 'Password saved. Sign in to the app with your new password. Other devices have been signed out.',
            again: 'Ask for a new link',
        },
        undo: {
            title: "This wasn't me: undo the email change",
            text: 'Choose a new password. Your old email goes back on the account, and every device is signed out, including whoever changed it.',
            button: 'Undo and save password',
            weak: 'Use 8 to 72 characters, not only spaces.',
            done: 'Done. Your email is back on the account. Sign in to the app with this email and your new password.',
            taken: 'Password saved and every device signed out, but your old email is now used by another account. Sign in with {email} and your new password, then change the email in the app.',
        },
        forgot: {
            title: 'Forgot password',
            text: "Enter your account's email. We'll send you a link to set a new password.",
            label: 'Email',
            button: 'Send link',
            invalid: 'Enter a valid email address.',
            done: 'If this email is registered, a link is on its way. Check your inbox and spam folder. The link works for 1 hour.',
        },
        delete: {
            title: 'Delete account',
            text: 'This deletes your Bukuresipi account at once and cannot be undone: your saved places and recipes, shares and screenshots, ratings and reviews, and your reports. Restaurants other users shared stay. Signed up with Google? Set a password first with Forgot password.',
            email: 'Email',
            password: 'Password',
            button: 'Delete my account',
            confirm: 'Delete this account for good?',
            invalid: 'Enter a valid email address.',
            wrong: 'Wrong email or password. Forgot your password? Reset it first.',
            owner: 'The owner account cannot be deleted.',
            done: 'Your account has been deleted. Thank you for using Bukuresipi.',
        },
    },
    notFound: { title: 'Page not found', text: 'This page does not exist or has moved.', home: 'Go to the home page' },
    family: {
        title: 'Family invite',
        h1: "You're invited to a family on Bukuresipi",
        lead: "Share recipes, places to eat and a shopping list with your family. Review who can see your saved items when you join.",
        steps: [
            ['Have the app?', 'Open this link again from WhatsApp (or wherever you got it). It opens in Bukuresipi and asks if you want to join.'],
            ['Not yet?', 'Install Bukuresipi, sign in, then tap the invite link again.'],
        ],
        note: 'Invite links expire after 7 days. Ask the family owner for a new link if this one no longer works.',
    },
}

export const t = (lang: Lang) => (lang === 'en' ? en : ms)

// Mock Database untuk Pengujian Lokal
const MOCK_DB = {
  users: [
    { id: 'usr_gudang', nama: 'Apoteker Budi', email: 'budi.gudang@gmail.com', role: 'Admin_Gudang', unitId: 'unit_gudang', telegramId: '123456789' },
    { id: 'usr_apotek', nama: 'Asisten Apoteker Siti', email: 'siti.apotek@gmail.com', role: 'Staff_Jaringan', unitId: 'unit_apotek', telegramId: '987654321' },
    { id: 'usr_pustu', nama: 'Mantri Joko', email: 'joko.pustu@gmail.com', role: 'Staff_Jaringan', unitId: 'unit_pustu', telegramId: '456789012' },
    { id: 'usr_polindes', nama: 'Bidan Sri', email: 'sri.polindes@gmail.com', role: 'Staff_Jaringan', unitId: 'unit_polindes', telegramId: '567890123' },
    { id: 'usr_rawat', nama: 'Perawat Dedi', email: 'dedi.rawatinap@gmail.com', role: 'Staff_Jaringan', unitId: 'unit_rawat', telegramId: '678901234' }
  ],
  
  units: [
    { id: 'unit_gudang', nama: 'Gudang Farmasi Utama (Satu Pintu)', tipe: 'Gudang', categories: ['Umum', 'KIA', 'Obat Keras', 'Psikotropika', 'Cairan'] },
    { id: 'unit_apotek', nama: 'Apotek Puskesmas Induk', tipe: 'Apotek', categories: ['Umum', 'KIA', 'Cairan'] },
    { id: 'unit_pustu', nama: 'Pustu Mawar Jaya', tipe: 'Pustu', categories: ['Umum', 'KIA'] },
    { id: 'unit_polindes', nama: 'Polindes Desa Sukamaju', tipe: 'Polindes', categories: ['KIA'] },
    { id: 'unit_rawat', nama: 'Ruang Rawat Inap Terpadu', tipe: 'Rawat_Inap', categories: ['Umum', 'KIA', 'Obat Keras', 'Cairan'] }
  ],

  masterObat: [
    { id: 'OBT001', nama: 'Paracetamol 500mg', satuan: 'Tablet', kategori: 'Umum', statusFornas: 'Fornas', harga: 150, sumber: 'APBD' },
    { id: 'OBT002', nama: 'Amoxicillin 500mg', satuan: 'Tablet', kategori: 'Umum', statusFornas: 'Fornas', harga: 250, sumber: 'APBD' },
    { id: 'OBT003', nama: 'Fe (Zat Besi) + Asam Folat', satuan: 'Tablet', kategori: 'KIA', statusFornas: 'Fornas', harga: 100, sumber: 'Dinkes' },
    { id: 'OBT004', nama: 'Vaksin TT (Tetanus Toksoid)', satuan: 'Vial', kategori: 'KIA', statusFornas: 'Fornas', harga: 15000, sumber: 'Dinkes' },
    { id: 'OBT005', nama: 'Oksitosin Injeksi 10 UI/ml', satuan: 'Ampul', kategori: 'KIA', statusFornas: 'Fornas', harga: 5000, sumber: 'JKN' },
    { id: 'OBT006', nama: 'Ketorolac Injeksi 30mg/ml', satuan: 'Ampul', kategori: 'Obat Keras', statusFornas: 'Puskesmas', harga: 8000, sumber: 'JKN' },
    { id: 'OBT007', nama: 'Diazepam 2mg', satuan: 'Tablet', kategori: 'Psikotropika', statusFornas: 'Fornas', harga: 600, sumber: 'JKN' },
    { id: 'OBT008', nama: 'Cairan Ringer Laktat (RL) 500ml', satuan: 'Botol', kategori: 'Cairan', statusFornas: 'Fornas', harga: 12000, sumber: 'APBD' },
    { id: 'OBT009', nama: 'Vitamin C 50mg', satuan: 'Tablet', kategori: 'Umum', statusFornas: 'Fornas', harga: 80, sumber: 'Dinkes' }
  ],

  stokGudang: [
    // Multiple batch for FEFO demonstration
    { id: 'OBT001', batch: 'B01A', ed: '2026-10-15', sisa: 1200, sumber: 'APBD' }, // ED Dekat
    { id: 'OBT001', batch: 'B01B', ed: '2027-08-20', sisa: 3000, sumber: 'APBD' }, // ED Jauh
    { id: 'OBT002', batch: 'B02A', ed: '2026-12-01', sisa: 800, sumber: 'APBD' },
    { id: 'OBT003', batch: 'B03A', ed: '2027-01-10', sisa: 2500, sumber: 'Dinkes' },
    { id: 'OBT004', batch: 'B04A', ed: '2026-09-30', sisa: 50, sumber: 'Dinkes' }, // ED Dekat (KIA)
    { id: 'OBT004', batch: 'B04B', ed: '2027-04-15', sisa: 200, sumber: 'Dinkes' },
    { id: 'OBT005', batch: 'B05A', ed: '2027-05-18', sisa: 150, sumber: 'JKN' },
    { id: 'OBT006', batch: 'B06A', ed: '2027-11-22', sisa: 100, sumber: 'JKN' },
    { id: 'OBT007', batch: 'B07A', ed: '2027-02-14', sisa: 300, sumber: 'JKN' },
    { id: 'OBT008', batch: 'B08A', ed: '2026-11-10', sisa: 500, sumber: 'APBD' },
    { id: 'OBT009', batch: 'B09A', ed: '2027-12-01', sisa: 5000, sumber: 'Dinkes' }
  ],

  stokJaringan: [
    // Stok awal sub-unit
    { unitId: 'unit_apotek', obatId: 'OBT001', sisa: 150 },
    { unitId: 'unit_apotek', obatId: 'OBT002', sisa: 100 },
    { unitId: 'unit_apotek', obatId: 'OBT008', sisa: 20 },
    { unitId: 'unit_pustu', obatId: 'OBT001', sisa: 50 },
    { unitId: 'unit_pustu', obatId: 'OBT009', sisa: 120 },
    { unitId: 'unit_polindes', obatId: 'OBT003', sisa: 80 },
    { unitId: 'unit_polindes', obatId: 'OBT004', sisa: 5 },
    { unitId: 'unit_rawat', obatId: 'OBT006', sisa: 15 },
    { unitId: 'unit_rawat', obatId: 'OBT008', sisa: 40 }
  ],

  lplpo: [
    // Riwayat transaksi LPLPO
    {
      id: 'LPLPO_001',
      unitId: 'unit_polindes',
      bulan: 7,
      tahun: 2026,
      tanggal: '2026-07-28',
      items: [
        { obatId: 'OBT003', namaObat: 'Fe (Zat Besi) + Asam Folat', stokAwal: 100, penerimaan: 50, pemakaian: 70, sisaStok: 80, jumlahMinta: 100, jumlahBeri: 100, batchBeri: 'B03A' },
        { obatId: 'OBT004', namaObat: 'Vaksin TT (Tetanus Toksoid)', stokAwal: 10, penerimaan: 5, pemakaian: 10, sisaStok: 5, jumlahMinta: 10, jumlahBeri: 10, batchBeri: 'B04A' }
      ],
      status: 'Approved'
    },
    {
      id: 'LPLPO_002',
      unitId: 'unit_pustu',
      bulan: 7,
      tahun: 2026,
      tanggal: '2026-07-30',
      items: [
        { obatId: 'OBT001', namaObat: 'Paracetamol 500mg', stokAwal: 80, penerimaan: 100, pemakaian: 130, sisaStok: 50, jumlahMinta: 200, jumlahBeri: 150, batchBeri: 'B01A' }
      ],
      status: 'Approved'
    }
  ],

  telegramLogs: [
    { timestamp: '2026-08-11T10:00:00+07:00', from: 'System', text: 'Bot Telegram Aktif. Menghubungkan sistem Inventory Farmasi Puskesmas...' }
  ],

  penerimaanObat: [
    // Contoh riwayat penerimaan awal
    {
      id: 'TRM_001',
      tanggal: '2026-07-01',
      noDokumen: 'SBBK-145/VII/2026',
      sumber: 'Dropping_Dinkes',
      asalPengirim: 'IFK Dinas Kesehatan Kabupaten',
      inputOleh: 'Apoteker Budi',
      items: [
        { obatId: 'OBT001', namaObat: 'Paracetamol 500mg', batch: 'B01A', ed: '2026-10-15', jumlah: 2000, kondisi: 'Baik', satuan: 'Tablet' },
        { obatId: 'OBT003', namaObat: 'Fe (Zat Besi) + Asam Folat', batch: 'B03A', ed: '2027-01-10', jumlah: 3000, kondisi: 'Baik', satuan: 'Tablet' },
        { obatId: 'OBT004', namaObat: 'Vaksin TT (Tetanus Toksoid)', batch: 'B04A', ed: '2026-09-30', jumlah: 100, kondisi: 'Baik', satuan: 'Vial' }
      ]
    },
    {
      id: 'TRM_002',
      tanggal: '2026-07-15',
      noDokumen: 'FAKT-2026-0712',
      sumber: 'Belanja_JKN',
      asalPengirim: 'PBF Kimia Farma',
      inputOleh: 'Apoteker Budi',
      items: [
        { obatId: 'OBT006', namaObat: 'Ketorolac Injeksi 30mg/ml', batch: 'B06A', ed: '2027-11-22', jumlah: 150, kondisi: 'Baik', satuan: 'Ampul' },
        { obatId: 'OBT008', namaObat: 'Cairan Ringer Laktat (RL) 500ml', batch: 'B08A', ed: '2026-11-10', jumlah: 600, kondisi: 'Baik', satuan: 'Botol' }
      ]
    }
  ]
};

// LocalStorage Helper
const getLocalDB = () => {
  const local = localStorage.getItem('sipot_mock_db');
  if (!local) {
    localStorage.setItem('sipot_mock_db', JSON.stringify(MOCK_DB));
    return MOCK_DB;
  }
  return JSON.parse(local);
};

const saveLocalDB = (db) => {
  localStorage.setItem('sipot_mock_db', JSON.stringify(db));
};

// API Simulasi Backend
const MockBackend = {
  getUsers: () => {
    return getLocalDB().users;
  },

  getUnits: () => {
    return getLocalDB().units;
  },

  getMasterObat: () => {
    return getLocalDB().masterObat;
  },

  getStokGudang: () => {
    return getLocalDB().stokGudang;
  },

  getStokJaringan: (unitId) => {
    const db = getLocalDB();
    // Kembalikan sisa stok untuk unit tertentu
    return db.stokJaringan.filter(s => s.unitId === unitId);
  },

  getLplpo: (unitId) => {
    const db = getLocalDB();
    if (unitId === 'unit_gudang') {
      return db.lplpo;
    }
    return db.lplpo.filter(l => l.unitId === unitId);
  },

  logTelegram: (from, text) => {
    const db = getLocalDB();
    db.telegramLogs.unshift({
      timestamp: new Date().toISOString(),
      from: from,
      text: text
    });
    // Batasi log maksimal 30
    if (db.telegramLogs.length > 30) db.telegramLogs.pop();
    saveLocalDB(db);
    // Trigger custom event untuk update UI logs telegram secara real-time
    window.dispatchEvent(new Event('telegram_log_updated'));
    // Trigger khusus pesan dari Bot (untuk unread badge di widget)
    if (from === 'Bot Telegram') {
      window.dispatchEvent(new Event('telegram_new_bot_message'));
    }
  },

  getTelegramLogs: () => {
    return getLocalDB().telegramLogs;
  },

  submitLplpo: (unitId, items, bulan, tahun) => {
    const db = getLocalDB();
    const unit = db.units.find(u => u.id === unitId);
    const newLplpo = {
      id: 'LPLPO_' + String(db.lplpo.length + 1).padStart(3, '0'),
      unitId: unitId,
      bulan: parseInt(bulan),
      tahun: parseInt(tahun),
      tanggal: new Date().toISOString().split('T')[0],
      items: items.map(item => ({
        obatId: item.obatId,
        namaObat: item.namaObat,
        stokAwal: parseInt(item.stokAwal || 0),
        penerimaan: parseInt(item.penerimaan || 0),
        pemakaian: parseInt(item.pemakaian || 0),
        sisaStok: parseInt(item.sisaStok || 0),
        jumlahMinta: parseInt(item.jumlahMinta || 0),
        jumlahBeri: 0, // Belum disetujui
        batchBeri: ''
      })),
      status: 'Pending'
    };

    db.lplpo.unshift(newLplpo);
    saveLocalDB(db);

    // Kirim notifikasi Telegram ke Gudang (Simulasi)
    const textNotif = `📦 *LPLPO Baru Diajukan!*\n` +
      `Dari: *${unit.nama}*\n` +
      `Periode: ${bulan}/${tahun}\n` +
      `Jumlah item: ${items.length} obat\n` +
      `Detail: Silakan tinjau dan berikan persetujuan di Dashboard Gudang.`;
    MockBackend.logTelegram('Bot Telegram', textNotif);

    return { success: true, lplpo: newLplpo };
  },

  approveLplpo: (lplpoId, approvalItems) => {
    const db = getLocalDB();
    const lplpo = db.lplpo.find(l => l.id === lplpoId);
    if (!lplpo) return { success: false, message: 'LPLPO tidak ditemukan.' };

    const unit = db.units.find(u => u.id === lplpo.unitId);

    // Proses item
    approvalItems.forEach(appItem => {
      const dbItem = lplpo.items.find(i => i.obatId === appItem.obatId);
      if (dbItem) {
        const jumlahBeri = parseInt(appItem.jumlahBeri || 0);
        dbItem.jumlahBeri = jumlahBeri;
        dbItem.batchBeri = appItem.batchBeri || 'BATCH-AUTO';

        // 1. Kurangi stok di gudang utama berdasarkan batch
        const batchGudang = db.stokGudang.find(sg => sg.id === appItem.obatId && sg.batch === appItem.batchBeri);
        if (batchGudang) {
          batchGudang.sisa = Math.max(0, batchGudang.sisa - jumlahBeri);
        }

        // 2. Tambah stok di unit jaringan penerima (Sisa Stok Dilaporkan + Jumlah Pemberian)
        const stokUnit = db.stokJaringan.find(sj => sj.unitId === lplpo.unitId && sj.obatId === appItem.obatId);
        const sisaStokDilaporkan = parseInt(dbItem.sisaStok || 0);
        if (stokUnit) {
          stokUnit.sisa = sisaStokDilaporkan + jumlahBeri;
        } else {
          db.stokJaringan.push({
            unitId: lplpo.unitId,
            obatId: appItem.obatId,
            sisa: sisaStokDilaporkan + jumlahBeri
          });
        }
      }
    });

    lplpo.status = 'Approved';
    saveLocalDB(db);

    // Kirim notifikasi Telegram ke Jaringan (Simulasi)
    const detailObat = approvalItems.map(item => {
      const obat = db.masterObat.find(o => o.id === item.obatId);
      return `- ${obat.nama}: disetujui ${item.jumlahBeri} ${obat.satuan} (Batch: ${item.batchBeri})`;
    }).join('\n');

    const textNotif = `✅ *LPLPO Anda Telah Disetujui!*\n` +
      `Untuk Unit: *${unit.nama}*\n` +
      `Status: Selesai di-Mutasi\n\n` +
      `*Rincian Penyerahan Obat:*\n${detailObat}\n\n` +
      `Silakan ambil obat di Gudang Farmasi Utama.`;
    MockBackend.logTelegram('Bot Telegram', textNotif);

    return { success: true, lplpo: lplpo };
  },

  getRecommendedBatches: (obatId, jumlahMinta) => {
    const db = getLocalDB();
    // Ambil stok gudang untuk obat ini, urutkan berdasarkan Expiry Date (FEFO)
    const batches = db.stokGudang
      .filter(sg => sg.id === obatId && sg.sisa > 0)
      .sort((a, b) => new Date(a.ed) - new Date(b.ed));

    return batches;
  },

  // ==========================================
  // PENERIMAAN OBAT GUDANG
  // ==========================================

  getPenerimaan: () => {
    const db = getLocalDB();
    return [...db.penerimaanObat].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  },

  submitPenerimaan: (data) => {
    const db = getLocalDB();

    // Generate ID
    const newId = 'TRM_' + String(db.penerimaanObat.length + 1).padStart(3, '0');

    const newPenerimaan = {
      id: newId,
      tanggal: data.tanggal,
      noDokumen: data.noDokumen,
      sumber: data.sumber,
      asalPengirim: data.asalPengirim,
      inputOleh: data.inputOleh,
      items: data.items.map(item => ({
        obatId: item.obatId,
        namaObat: item.namaObat,
        satuan: item.satuan,
        batch: item.batch,
        ed: item.ed,
        jumlah: parseInt(item.jumlah || 0),
        kondisi: item.kondisi
      }))
    };

    // Simpan ke riwayat penerimaan
    db.penerimaanObat.unshift(newPenerimaan);

    // Update Stok Gudang (Stok_Induk) per Batch — FEFO-aware
    newPenerimaan.items.forEach(item => {
      if (item.kondisi === 'Rusak') return; // Obat rusak tidak masuk stok

      // Sumber anggaran dari master obat
      const masterObat = db.masterObat.find(o => o.id === item.obatId);
      const sumberAnggaran = masterObat ? masterObat.sumber : data.sumber;

      // Cek apakah batch yang sama sudah ada di stok gudang
      const existingBatch = db.stokGudang.find(
        sg => sg.id === item.obatId && sg.batch === item.batch
      );

      if (existingBatch) {
        // Jika batch sudah ada, tambahkan kuantitasnya
        existingBatch.sisa += item.jumlah;
      } else {
        // Jika batch baru, tambahkan baris baru ke stokGudang
        db.stokGudang.push({
          id: item.obatId,
          batch: item.batch,
          ed: item.ed,
          sisa: item.jumlah,
          sumber: sumberAnggaran
        });
      }
    });

    saveLocalDB(db);

    // Notifikasi Telegram
    const labelSumber = {
      'Dropping_Dinkes': '📦 Dropping Dinkes',
      'Belanja_JKN': '🛒 Belanja JKN',
      'Belanja_APBD': '🛒 Belanja APBD',
      'Retur_Jaringan': '↩️ Retur Jaringan'
    };
    const itemSummary = newPenerimaan.items
      .map(i => `- ${i.namaObat}: ${i.jumlah} ${i.satuan} (Batch: ${i.batch}, Exp: ${i.ed})`)
      .join('\n');

    const textNotif =
      `📥 *Penerimaan Obat Baru Dicatat!*\n` +
      `ID: *${newId}*\n` +
      `Sumber: ${labelSumber[data.sumber] || data.sumber}\n` +
      `No. Dokumen: ${data.noDokumen}\n` +
      `Dari: ${data.asalPengirim}\n` +
      `Input oleh: ${data.inputOleh}\n\n` +
      `*Detail Item (${newPenerimaan.items.length} obat):*\n${itemSummary}`;

    MockBackend.logTelegram('Bot Telegram', textNotif);

    return { success: true, penerimaan: newPenerimaan };
  },

  resetDatabase: () => {
    localStorage.setItem('sipot_mock_db', JSON.stringify(MOCK_DB));
    window.dispatchEvent(new Event('telegram_log_updated'));
    return true;
  }
};
window.MockBackend = MockBackend;

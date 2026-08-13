/**
 * SIPOT-6: Sistem Inventory Puskesmas Satu Pintu (Backend Google Apps Script)
 * 
 * Petunjuk Setup Produksi:
 * 1. Paste kode Code.gs ini, dan Index.html ke Google Apps Script.
 * 2. Sebelum deploy, isi Script Properties (Project Settings > Script Properties):
 *    - TELEGRAM_BOT_TOKEN  : Token bot Telegram Anda
 *    - SPREADSHEET_ID      : (Opsional) ID spreadsheet jika tidak container-bound
 * 3. Klik "Deploy" -> "New deployment" -> Select type: "Web app".
 *    - Execute as: "Me" (Email Anda)
 *    - Who has access: "Anyone with Google Account" (untuk keamanan lebih baik)
 * 4. Daftarkan webhook Telegram:
 *    https://api.telegram.org/bot<TOKEN>/setWebhook?url=<URL_WEB_APP>
 */

// KONFIGURASI UTAMA (Nilai fallback jika Script Properties belum diset)
const SPREADSHEET_ID = ""; // Kosongkan jika container-bound

/**
 * Membaca Telegram Bot Token dari Script Properties (AMAN)
 * Tidak pernah hardcode token di kode sumber!
 */
function getTelegramToken() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TELEGRAM_BOT_TOKEN');
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN belum diset di Script Properties.');
  return token;
}

/**
 * Mendapatkan instance Spreadsheet utama
 */
function getSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('SPREADSHEET_ID');
  
  if (savedId) {
    return SpreadsheetApp.openById(savedId);
  }
  if (SPREADSHEET_ID && SPREADSHEET_ID !== "") {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Cek apakah aplikasi sudah di-setup
 */
function checkSetupStatus() {
  const props = PropertiesService.getScriptProperties();
  return props.getProperty('SETUP_COMPLETE') === 'true';
}

/**
 * Menjalankan Auto Setup: Membuat Spreadsheet & Tab yang dibutuhkan
 */
function runAutoSetup() {
  try {
    // 1. Buat Spreadsheet Baru
    const ss = SpreadsheetApp.create('Database SIPOT-6');
    const ssId = ss.getId();
    
    // 2. Buat Sheet & Header
    const sheetsToCreate = [
      { name: 'Master_Obat', headers: ['ID_Obat', 'Nama_Obat', 'Kategori', 'Status_Formularium', 'Harga_Beli', 'Satuan'] },
      { name: 'Unit_Jaringan', headers: ['ID_Unit', 'Nama_Unit', 'Jenis_Unit'] },
      { name: 'Stok_Induk', headers: ['ID_Obat', 'Nama_Obat', 'Batch_No', 'Expiry_Date', 'Sisa_Stok'] },
      { name: 'Stok_Jaringan', headers: ['ID_Unit', 'Nama_Unit', 'ID_Obat', 'Nama_Obat', 'Sisa_Stok'] },
      { name: 'LPLPO', headers: ['ID_LPLPO', 'Tanggal', 'ID_Unit', 'Nama_Unit', 'ID_Obat', 'Nama_Obat', 'Sisa_Stok', 'Jumlah_Minta', 'Status', 'Jumlah_Beri', 'Batch_Beri', 'Tanggal_Approve'] },
      { name: 'User_Config', headers: ['Telegram_Chat_ID', 'Nama_Lengkap', 'Role', 'ID_Unit'] }
    ];

    sheetsToCreate.forEach((config, index) => {
      let sheet;
      if (index === 0) {
        // Gunakan Sheet1 bawaan dan ganti namanya
        sheet = ss.getSheets()[0];
        sheet.setName(config.name);
      } else {
        sheet = ss.insertSheet(config.name);
      }
      
      // Set Header
      sheet.getRange(1, 1, 1, config.headers.length).setValues([config.headers]);
      sheet.getRange(1, 1, 1, config.headers.length).setFontWeight("bold").setBackground("#f3f4f6");
      sheet.setFrozenRows(1);
    });
    
    // 3. Simpan ke Script Properties
    const props = PropertiesService.getScriptProperties();
    props.setProperty('SPREADSHEET_ID', ssId);
    props.setProperty('SETUP_COMPLETE', 'true');
    
    return { success: true, url: ss.getUrl() };
  } catch (error) {
    Logger.log("Setup Error: " + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * 1. RENDER WEB APP FRONTEND (doGet)
 */
function doGet(e) {
  // Merender template HTML index.html
  const htmlOutput = HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('SIPOT-6: Inventory Farmasi Puskesmas')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  return htmlOutput;
}

// ==========================================
// SERVER-SIDE AUTHORIZATION GUARD
// ==========================================

/**
 * Mendapatkan email user yang sedang login melalui session Google.
 * Berfungsi saat Web App di-deploy dengan akses "Anyone with Google Account".
 * Mengembalikan null jika tidak ada session (akses anonim).
 */
function getSessionEmail() {
  try {
    return Session.getActiveUser().getEmail() || null;
  } catch(e) {
    return null;
  }
}

/**
 * Guard otorisasi berbasis role (DIJALANKAN DI SERVER).
 * Melempar Error jika user tidak punya role yang dibutuhkan.
 * @param {string[]} allowedRoles - Array role yang diizinkan, misal ['Admin_Gudang']
 * @returns {object} Data user yang sedang login
 */
function requireRole(allowedRoles) {
  const email = getSessionEmail();
  if (!email) throw new Error('UNAUTHORIZED: Sesi tidak ditemukan. Silakan login ulang.');

  const sheet = getSpreadsheet().getSheetByName('User_Config');
  if (!sheet) throw new Error('UNAUTHORIZED: Tabel User_Config tidak ditemukan.');

  const data = getSheetRowsAsObjects(sheet);
  const user = data.find(u => String(u.Email || '').toLowerCase() === email.toLowerCase());
  if (!user) throw new Error('UNAUTHORIZED: Email Anda (' + email + ') tidak terdaftar di sistem.');

  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.Role)) {
      throw new Error('FORBIDDEN: Role ' + user.Role + ' tidak memiliki akses ke operasi ini.');
    }
  }
  return user;
}

// ==========================================
// SERVER-SIDE FUNCTIONS (dipanggil via google.script.run)
// Semua fungsi ini sudah dilindungi otorisasi sisi server
// ==========================================

/** Mendapatkan data master obat (semua role bisa akses) */
function serverGetMasterObat() {
  requireRole(null); // hanya butuh login, semua role boleh
  const sheet = getSpreadsheet().getSheetByName('Master_Obat');
  return getSheetRowsAsObjects(sheet);
}

/** Mendapatkan stok gudang - hanya Admin_Gudang */
function serverGetStokGudang() {
  requireRole(['Admin_Gudang']);
  return getStokGudangData();
}

/** Mendapatkan stok unit jaringan - Staff_Jaringan hanya lihat unitnya sendiri */
function serverGetStokJaringan() {
  const user = requireRole(['Admin_Gudang', 'Staff_Jaringan']);
  if (user.Role === 'Staff_Jaringan') {
    return getStokJaringanData(user.ID_Unit);
  }
  // Admin_Gudang bisa lihat semua
  const sheet = getSpreadsheet().getSheetByName('Stok_Jaringan');
  return getSheetRowsAsObjects(sheet);
}

/** Mendapatkan daftar user - hanya Admin_Gudang */
function serverGetUsers() {
  requireRole(['Admin_Gudang']);
  const sheet = getSpreadsheet().getSheetByName('User_Config');
  return getSheetRowsAsObjects(sheet);
}

/** Mendapatkan daftar unit jaringan */
function serverGetUnits() {
  requireRole(null);
  const sheet = getSpreadsheet().getSheetByName('Unit_Jaringan');
  return getSheetRowsAsObjects(sheet);
}

/** Mendapatkan daftar LPLPO sesuai role */
function serverGetLplpoList() {
  const user = requireRole(['Admin_Gudang', 'Staff_Jaringan']);
  const sheet = getSpreadsheet().getSheetByName('LPLPO');
  const allData = getSheetRowsAsObjects(sheet);
  if (user.Role === 'Staff_Jaringan') {
    return allData.filter(l => l.ID_Unit === user.ID_Unit);
  }
  return allData;
}

/** Mendapatkan info user yang sedang login (untuk frontend) */
function serverGetCurrentUser() {
  const email = getSessionEmail();
  if (!email) return null;
  const sheet = getSpreadsheet().getSheetByName('User_Config');
  if (!sheet) return null;
  const data = getSheetRowsAsObjects(sheet);
  return data.find(u => String(u.Email || '').toLowerCase() === email.toLowerCase()) || null;
}

/** Submit LPLPO baru - hanya Staff_Jaringan */
function serverSubmitLplpo(lplpoData) {
  const user = requireRole(['Staff_Jaringan']);
  // Pastikan data yang disubmit adalah untuk unit user sendiri
  if (lplpoData.ID_Unit && lplpoData.ID_Unit !== user.ID_Unit) {
    throw new Error('FORBIDDEN: Anda hanya bisa submit LPLPO untuk unit Anda sendiri.');
  }
  const sheet = getSpreadsheet().getSheetByName('LPLPO');
  const row = [
    lplpoData.ID_LPLPO, lplpoData.Tanggal, user.ID_Unit, lplpoData.Nama_Unit,
    lplpoData.ID_Obat, lplpoData.Nama_Obat, lplpoData.Sisa_Stok,
    lplpoData.Jumlah_Minta, 'Pending', '', '', ''
  ];
  sheet.appendRow(row);
  return { success: true };
}

/** Approve LPLPO - hanya Admin_Gudang (proteksi ganda dengan LockService) */
function serverApproveLplpo(lplpoId) {
  const user = requireRole(['Admin_Gudang']);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const success = processLplpoApprovalDefault(lplpoId, user.Nama_Lengkap);
    return { success: success };
  } catch(e) {
    return { success: false, error: e.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * 2. WEBHOOK TELEGRAM BOT (doPost)
 * Menerima interaksi tombol & perintah chat langsung dari Telegram
 */
function doPost(e) {
  try {
    const postData = JSON.parse(e.postData.contents);
    
    // Penanganan Callback Query (Tekan tombol inline keyboard)
    if (postData.callback_query) {
      handleTelegramCallback(postData.callback_query);
    } 
    // Penanganan Pesan Chat Biasa
    else if (postData.message) {
      handleTelegramMessage(postData.message);
    }
  } catch (err) {
    Logger.log("Error doPost: " + err.toString());
  }
  
  // Selalu balas dengan HTTP 200 OK ke Telegram
  return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Memproses perintah chat Telegram biasa
 */
function handleTelegramMessage(message) {
  const chatId = message.chat.id;
  const text = message.text ? message.text.trim() : "";
  const fromId = message.from.id;

  // Cek apakah pengguna terdaftar di User_Config
  const user = getUserByTelegramId(fromId);
  if (!user) {
    sendTelegramMessage(chatId, "⚠️ *Akses Ditolak*\nID Telegram Anda (`" + fromId + "`) belum terdaftar di sistem SIPOT-6. Silakan hubungi Admin Gudang Farmasi.");
    return;
  }

  const cleanText = text.toLowerCase();

  // ROUTING PERINTAH / COMMAND
  if (cleanText === "/start") {
    const welcome = "👋 *Halo, Selamat Datang di Bot Puskesmas Smart!*\n\n" +
      "Anda login sebagai: *" + user.Nama_Lengkap + "* (" + user.Role + ")\n" +
      "Unit Kerja: *" + user.Nama_Unit + "*\n\n" +
      "*Perintah yang tersedia:*\n" +
      "📦 `/inv_stok` - Tampilkan sisa stok obat di unit Anda\n" +
      "🔍 `/inv_stok [nama_obat]` - Cari detail stok obat spesifik di Gudang Utama";
    sendTelegramMessage(chatId, welcome);
  } 
  
  // COMMAND: Cek Stok (/inv_stok)
  else if (cleanText.startsWith("/inv_stok")) {
    const query = cleanText.replace("/inv_stok", "").trim();
    
    if (query === "") {
      // Tampilkan ringkasan stok unit pengguna jika dia staff jaringan
      if (user.Role === "Staff_Jaringan") {
        const stokUnit = getStokJaringanData(user.ID_Unit);
        let msg = "📦 *Stok Obat di " + user.Nama_Unit + ":*\n\n";
        if (stokUnit.length === 0) {
          msg += "_Tidak ada stok obat yang tercatat di unit Anda._";
        } else {
          stokUnit.forEach(s => {
            msg += "- *" + s.Nama_Obat + "*: " + s.Sisa_Stok + "\n";
          });
        }
        sendTelegramMessage(chatId, msg);
      } else {
        // Jika admin, tampilkan stok global gudang
        const stokGudang = getStokGudangData();
        let msg = "📦 *Stok Gudang Utama (GFT) Puskesmas:*\n\n";
        stokGudang.forEach(s => {
          msg += "- *" + s.Nama_Obat + "* (Batch: " + s.Batch_No + "): " + s.Sisa_Stok + " (Exp: " + s.Expiry_Date + ")\n";
        });
        sendTelegramMessage(chatId, msg);
      }
    } else {
      // Tampilkan detail obat spesifik dari Gudang Utama
      const res = searchObatGudang(query);
      sendTelegramMessage(chatId, res);
    }
  } 
  
  // PERINTAH LAIN / BUKAN PREFIX INVENTORY
  else {
    sendTelegramMessage(chatId, "❓ Perintah tidak dikenal. Gunakan `/start` untuk bantuan.");
  }
}

/**
 * Memproses callback data dari tombol interaktif Telegram
 */
function handleTelegramCallback(callbackQuery) {
  const data = callbackQuery.data; // Contoh: "inv_approve_LPLPO_003"
  const chatId = callbackQuery.message.chat.id;
  const messageId = callbackQuery.message.message_id;
  const fromId = callbackQuery.from.id;

  const user = getUserByTelegramId(fromId);
  if (!user || user.Role !== "Admin_Gudang") {
    answerCallbackQuery(callbackQuery.id, "Akses ditolak. Hanya Admin Gudang yang bisa menyetujui.");
    return;
  }

  // Proses Persetujuan Cepat LPLPO dari Telegram
  if (data.indexOf("inv_approve_") === 0) {
    const lplpoId = data.replace("inv_approve_", "");
    
    // Concurrency Lock
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000); // Tunggu maksimal 10 detik
      
      const success = processLplpoApprovalDefault(lplpoId, user.Nama_Lengkap);
      if (success) {
        answerCallbackQuery(callbackQuery.id, "LPLPO " + lplpoId + " Berhasil Disetujui!");
        // Edit pesan asli di grup untuk menghapus tombol dan menandai selesai
        editTelegramMessage(chatId, messageId, "✅ *LPLPO " + lplpoId + " Telah Disetujui!*\nDiproses oleh: *" + user.Nama_Lengkap + "* langsung via Telegram.");
      } else {
        answerCallbackQuery(callbackQuery.id, "Gagal memproses LPLPO. Mungkin sudah disetujui sebelumnya.");
      }
    } catch (e) {
      answerCallbackQuery(callbackQuery.id, "Sistem sibuk. Silakan coba lagi.");
    } finally {
      lock.releaseLock();
    }
  }
}

// ==========================================
// SPREADSHEET CRUD DATABASE FUNCTIONS
// ==========================================

/**
 * Mendapatkan data user berdasarkan Telegram Chat ID
 */
function getUserByTelegramId(telegramId) {
  const sheet = getSpreadsheet().getSheetByName("User_Config");
  if (!sheet) return null;
  const data = getSheetRowsAsObjects(sheet);
  
  const user = data.find(u => String(u.Telegram_Chat_ID) === String(telegramId));
  if (!user) return null;
  
  // Ambil nama unitnya
  const unitSheet = getSpreadsheet().getSheetByName("Unit_Jaringan");
  const units = getSheetRowsAsObjects(unitSheet);
  const unit = units.find(u => u.ID_Unit === user.ID_Unit);
  user.Nama_Unit = unit ? unit.Nama_Unit : "Unit Tidak Dikenal";
  
  return user;
}

function getStokGudangData() {
  const sheet = getSpreadsheet().getSheetByName("Stok_Induk");
  return getSheetRowsAsObjects(sheet);
}

function getStokJaringanData(unitId) {
  const sheet = getSpreadsheet().getSheetByName("Stok_Jaringan");
  const data = getSheetRowsAsObjects(sheet);
  return data.filter(d => d.ID_Unit === unitId);
}

/**
 * Mencari ketersediaan obat di Gudang Utama
 */
function searchObatGudang(query) {
  const masterSheet = getSpreadsheet().getSheetByName("Master_Obat");
  const masters = getSheetRowsAsObjects(masterSheet);
  const match = masters.find(m => m.Nama_Obat.toLowerCase().indexOf(query.toLowerCase()) > -1);

  if (!match) {
    return "❌ Obat *\"" + query + "\"* tidak ditemukan dalam formularium Puskesmas.";
  }

  const stokSheet = getSpreadsheet().getSheetByName("Stok_Induk");
  const stoks = getSheetRowsAsObjects(stokSheet);
  const batches = stoks.filter(s => s.ID_Obat === match.ID_Obat);

  let res = "🔍 *Informasi Obat: " + match.Nama_Obat + "*\n";
  res += "Kategori: " + match.Kategori + "\n";
  res += "Formularium: " + match.Status_Formularium + "\n";
  res += "Harga Beli: Rp " + match.Harga_Beli + " / " + match.Satuan + "\n\n";
  res += "*Stok Gudang Utama (FEFO):*\n";

  if (batches.length === 0) {
    res += "_Stok kosong di Gudang Utama._";
  } else {
    batches.forEach(b => {
      res += "- Batch *" + b.Batch_No + "* (Exp: " + b.Expiry_Date + "): " + b.Sisa_Stok + " " + match.Satuan + "\n";
    });
  }

  return res;
}

/**
 * Memproses persetujuan default LPLPO (Biasanya dipicu dari Telegram Bot)
 * Mengeluarkan obat dengan metode FEFO secara otomatis
 */
function processLplpoApprovalDefault(lplpoId, approverName) {
  const ss = getSpreadsheet();
  const lplpoSheet = ss.getSheetByName("LPLPO");
  const stokGudangSheet = ss.getSheetByName("Stok_Induk");
  const stokJaringanSheet = ss.getSheetByName("Stok_Jaringan");

  const lplpos = getSheetRowsAsObjects(lplpoSheet);
  
  // Filter baris item untuk LPLPO ID tersebut yang statusnya masih 'Pending'
  const targetItems = lplpos.filter(l => l.ID_LPLPO === lplpoId && l.Status === "Pending");
  if (targetItems.length === 0) return false;

  const stokGudang = getSheetRowsAsObjects(stokGudangSheet);
  const stokJaringan = getSheetRowsAsObjects(stokJaringanSheet);

  // Lakukan mutasi stok per item
  targetItems.forEach(item => {
    const jmlMinta = parseInt(item.Jumlah_Minta || 0);
    if (jmlMinta <= 0) return;

    // Cari batch obat ini di gudang, urutkan berdasarkan Expiry Date (FEFO)
    const batches = stokGudang
      .filter(sg => sg.ID_Obat === item.ID_Obat && parseInt(sg.Sisa_Stok) > 0)
      .sort((a, b) => new Date(a.Expiry_Date) - new Date(b.Expiry_Date));

    let sisaMinta = jmlMinta;
    let batchTerpilih = "AUTO-FEFO";
    let jmlBeri = 0;

    if (batches.length > 0) {
      // Ambil batch terdekat kadaluwarsanya
      const batchTerbaik = batches[0];
      batchTerpilih = batchTerbaik.Batch_No;
      jmlBeri = Math.min(sisaMinta, parseInt(batchTerbaik.Sisa_Stok));

      // Kurangi stok gudang utama di Sheet
      const sgRowIndex = findRowIndexByKeys(stokGudangSheet, { ID_Obat: item.ID_Obat, Batch_No: batchTerpilih });
      if (sgRowIndex > -1) {
        const curStok = parseInt(stokGudangSheet.getRange(sgRowIndex, 5).getValue()); // Asumsi kolom Sisa_Stok = kol 5
        stokGudangSheet.getRange(sgRowIndex, 5).setValue(Math.max(0, curStok - jmlBeri));
      }
    }

    // Tambah stok di unit jaringan penerima (Sisa Stok Dilaporkan + Jumlah Pemberian)
    const sjRowIndex = findRowIndexByKeys(stokJaringanSheet, { ID_Unit: item.ID_Unit, ID_Obat: item.ID_Obat });
    const sisaStokDilaporkan = parseInt(item.Sisa_Stok || 0);
    const stokBaru = sisaStokDilaporkan + jmlBeri;
    if (sjRowIndex > -1) {
      stokJaringanSheet.getRange(sjRowIndex, 5).setValue(stokBaru);
    } else {
      // Buat baris baru di stok jaringan
      stokJaringanSheet.appendRow([item.ID_Unit, item.Nama_Unit, item.ID_Obat, item.Nama_Obat, stokBaru]);
    }

    // Update baris LPLPO (jumlah pemberian, batch, status)
    const lplpoRowIndex = findRowIndexByKeys(lplpoSheet, { ID_LPLPO: lplpoId, ID_Obat: item.ID_Obat });
    if (lplpoRowIndex > -1) {
      lplpoSheet.getRange(lplpoRowIndex, 13).setValue(jmlBeri); // Jumlah_Beri
      lplpoSheet.getRange(lplpoRowIndex, 14).setValue(batchTerpilih); // Batch_Beri (kolom 14)
      lplpoSheet.getRange(lplpoRowIndex, 15).setValue("Approved"); // Status (kolom 15)
    }
  });

  return true;
}

// ==========================================
// TELEGRAM API WRAPPERS
// ==========================================

function sendTelegramMessage(chatId, text, inlineKeyboard) {
  const url = "https://api.telegram.org/bot" + getTelegramToken() + "/sendMessage";
  const payload = {
    chat_id: chatId,
    text: text,
    parse_mode: "Markdown"
  };

  if (inlineKeyboard) {
    payload.reply_markup = JSON.stringify({ inline_keyboard: inlineKeyboard });
  }

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  return response.getContentText();
}

function editTelegramMessage(chatId, messageId, text) {
  const url = "https://api.telegram.org/bot" + getTelegramToken() + "/editMessageText";
  const payload = {
    chat_id: chatId,
    message_id: messageId,
    text: text,
    parse_mode: "Markdown"
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  UrlFetchApp.fetch(url, options);
}

function answerCallbackQuery(callbackQueryId, text) {
  const url = "https://api.telegram.org/bot" + getTelegramToken() + "/answerCallbackQuery";
  const payload = {
    callback_query_id: callbackQueryId,
    text: text
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  UrlFetchApp.fetch(url, options);
}

// ==========================================
// UTILITIES SPREADSHEET ROW MAPPING
// ==========================================

function getSheetRowsAsObjects(sheet) {
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return [];

  const headers = values[0];
  const objects = [];

  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c];
    }
    objects.push(obj);
  }
  return objects;
}

function findRowIndexByKeys(sheet, keyValPair) {
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return -1;

  const headers = values[0];
  
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    let match = true;
    for (const key in keyValPair) {
      const colIndex = headers.indexOf(key);
      if (colIndex === -1 || String(row[colIndex]) !== String(keyValPair[key])) {
        match = false;
        break;
      }
    }
    if (match) return r + 1; // 1-indexed row number
  }
  return -1;
}

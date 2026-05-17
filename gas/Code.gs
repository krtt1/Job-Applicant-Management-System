// Google Apps Script - Code.gs
// Deploy: Extensions → Apps Script → Deploy → New deployment
// Type: Web App | Execute as: Me | Who has access: Anyone

var SHEET_NAME = 'applicants';

// ── Entry Points ─────────────────────────────────────────────

function doGet(e) {
  var action = e.parameter.action;
  try {
    if (action === 'getAll')   return jsonResponse(getAllApplicants());
    if (action === 'getById')  return jsonResponse(getApplicantById(e.parameter.id));
    return errorResponse('Unknown action: ' + action, 400);
  } catch (err) {
    return errorResponse(err.message, 500);
  }
}

function doPost(e) {
  try {
    var body   = JSON.parse(e.postData.contents);
    var action = body.action;
    if (action === 'create') return jsonResponse(createApplicant(body));
    if (action === 'update') return jsonResponse(updateApplicant(body));
    if (action === 'delete') return jsonResponse(deleteApplicant(body.id));
    return errorResponse('Unknown action: ' + action, 400);
  } catch (err) {
    return errorResponse(err.message, 500);
  }
}

// ── Sheet Helpers ─────────────────────────────────────────────

function getSheet() {
  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['id', 'name', 'phone', 'email', 'position', 'status', 'note', 'created_at']);
  }
  return sheet;
}

function getHeaders(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

// แปลง array row → object โดยใช้ headers เป็น key
function rowToObject(headers, row) {
  var obj = {};
  headers.forEach(function (h, i) { obj[h] = row[i]; });
  // แปลง Date object ที่ Sheets อาจส่งมาให้เป็น ISO string เสมอ
  if (obj.created_at instanceof Date) {
    obj.created_at = obj.created_at.toISOString();
  }
  return obj;
}

function getAllRows() {
  var sheet   = getSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var headers = getHeaders(sheet);
  var rows    = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return rows.map(function (row) { return rowToObject(headers, row); });
}

// คืนค่า row index (1-based) หรือ -1 ถ้าไม่เจอ
function findRowIndexById(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

// ── Validation Helpers ────────────────────────────────────────

function validateRequired(data, fields) {
  for (var i = 0; i < fields.length; i++) {
    if (!data[fields[i]] || String(data[fields[i]]).trim() === '') {
      throw new Error(fields[i] + ' is required');
    }
  }
}

function validateEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Invalid email format');
  }
}

function validatePhone(phone) {
  if (!/^[0-9]{9,10}$/.test(phone)) {
    throw new Error('Phone must be 9-10 digits');
  }
}

var VALID_STATUSES = ['Applied', 'Interview', 'Passed', 'Rejected'];

// กำหนด flow ที่อนุญาต — ป้องกันการย้อนกลับผิด flow
var ALLOWED_TRANSITIONS = {
  Applied:   ['Interview'],
  Interview: ['Passed', 'Rejected'],
  Passed:    [],
  Rejected:  []
};

function validateStatusTransition(current, next) {
  if (current === next) return; // ไม่เปลี่ยน ผ่านได้
  var allowed = ALLOWED_TRANSITIONS[current] || [];
  if (allowed.indexOf(next) === -1) {
    throw new Error('Cannot change status from "' + current + '" to "' + next + '"');
  }
}

// ── Duplicate Check ───────────────────────────────────────────
// ตรวจทั้ง email และ phone ในรอบเดียว เพื่อประสิทธิภาพ
// excludeId ใช้ตอน update เพื่อข้ามแถวของตัวเอง
function checkDuplicate(email, phone, excludeId) {
  var normalizedEmail = String(email).toLowerCase().trim();
  var normalizedPhone = String(phone).trim();
  var rows = getAllRows();

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (excludeId && String(row.id) === String(excludeId)) continue;

    if (String(row.email).toLowerCase().trim() === normalizedEmail) {
      throw new Error('Email already exists: ' + email);
    }
    if (String(row.phone).trim() === normalizedPhone) {
      throw new Error('Phone number already exists: ' + phone);
    }
  }
}

// ── CRUD ──────────────────────────────────────────────────────

function getAllApplicants() {
  return getAllRows();
}

function getApplicantById(id) {
  if (!id) throw new Error('id is required');
  var rows = getAllRows();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(id)) return rows[i];
  }
  throw new Error('Applicant not found: ' + id);
}

function createApplicant(data) {
  // 1. Validate required fields
  validateRequired(data, ['name', 'phone', 'email', 'position']);
  // 2. Validate format
  validateEmail(data.email);
  validatePhone(data.phone);
  // 3. Duplicate check (email OR phone)
  checkDuplicate(data.email, data.phone, null);

  var sheet = getSheet();
  var id    = Utilities.getUuid();
  var now   = new Date().toISOString();

  sheet.appendRow([
    id,
    data.name.trim(),
    data.phone.trim(),
    data.email.trim().toLowerCase(),
    data.position.trim(),
    'Applied',                              // status เริ่มต้นเสมอ
    data.note ? data.note.trim() : '',
    now
  ]);

  return {
    id:         id,
    name:       data.name.trim(),
    phone:      data.phone.trim(),
    email:      data.email.trim().toLowerCase(),
    position:   data.position.trim(),
    status:     'Applied',
    note:       data.note ? data.note.trim() : '',
    created_at: now
  };
}

function updateApplicant(data) {
  if (!data.id) throw new Error('id is required');

  var sheet    = getSheet();
  var rowIndex = findRowIndexById(sheet, data.id);
  if (rowIndex === -1) throw new Error('Applicant not found: ' + data.id);

  var headers   = getHeaders(sheet);
  var rowValues = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
  var current   = rowToObject(headers, rowValues);

  // ── Validate ──────────────────────────────────────────────
  // ใช้ค่าใหม่ถ้ามี ไม่งั้นใช้ค่าเดิม เพื่อ duplicate check ที่ถูกต้อง
  var newEmail  = data.email  !== undefined ? data.email.trim().toLowerCase()  : current.email;
  var newPhone  = data.phone  !== undefined ? data.phone.trim()                : current.phone;
  var newStatus = data.status !== undefined ? data.status                      : current.status;

  if (data.email)  validateEmail(newEmail);
  if (data.phone)  validatePhone(newPhone);

  // ตรวจ duplicate เพียงครั้งเดียวด้วยค่าที่จะบันทึกจริง
  if (data.email || data.phone) {
    checkDuplicate(newEmail, newPhone, data.id);
  }

  if (data.status) {
    if (VALID_STATUSES.indexOf(newStatus) === -1) {
      throw new Error('Invalid status: ' + data.status);
    }
    validateStatusTransition(current.status, newStatus);
  }

  // ── Merge & Write ─────────────────────────────────────────
  var updated = {
    id:         current.id,
    name:       data.name     !== undefined ? data.name.trim()     : current.name,
    phone:      newPhone,
    email:      newEmail,
    position:   data.position !== undefined ? data.position.trim() : current.position,
    status:     newStatus,
    note:       data.note     !== undefined ? data.note.trim()     : current.note,
    created_at: current.created_at
  };

  var newRow = headers.map(function (h) {
    return updated[h] !== undefined ? updated[h] : '';
  });
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([newRow]);

  return updated;
}

function deleteApplicant(id) {
  if (!id) throw new Error('id is required');
  var sheet    = getSheet();
  var rowIndex = findRowIndexById(sheet, id);
  if (rowIndex === -1) throw new Error('Applicant not found: ' + id);
  sheet.deleteRow(rowIndex);
  return { deleted: true, id: id };
}

// ── Response Helpers ──────────────────────────────────────────

function jsonResponse(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function errorResponse(message, code) {
  var output = ContentService.createTextOutput(
    JSON.stringify({ error: message, code: code || 500 })
  );
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

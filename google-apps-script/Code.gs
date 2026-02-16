/**
 * Google Apps Script — Enrollment Queuing System API
 *
 * SETUP:
 * 1. Open your Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete the default code and paste this entire file
 * 4. Click Deploy > New deployment
 * 5. Type: Web app
 * 6. Execute as: Me
 * 7. Who has access: Anyone
 * 8. Click Deploy and copy the URL
 * 9. Paste the URL into your .env.local as APPS_SCRIPT_URL
 */

// ===== ENTRY POINTS =====

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  try {
    var action = e.parameter.action;
    var result;

    switch (action) {
      // ----- Schedules -----
      case 'getSchedules':
        result = getSchedules();
        break;
      case 'addSchedule':
        result = addSchedule(JSON.parse(e.postData.contents));
        break;
      case 'updateSchedule':
        result = updateSchedule(JSON.parse(e.postData.contents));
        break;
      case 'deleteSchedule':
        result = deleteSchedule(parseInt(e.parameter.rowIndex, 10));
        break;

      // ----- Queue -----
      case 'getQueueEntries':
        result = getQueueEntries(e.parameter.course, e.parameter.yearLevel);
        break;
      case 'getAllQueueEntries':
        result = getAllQueueEntries();
        break;
      case 'findByStudentId':
        result = findByStudentId(e.parameter.studentId);
        break;
      case 'addQueueEntry':
        result = addQueueEntry(JSON.parse(e.postData.contents));
        break;
      case 'updateQueueEntry':
        result = updateQueueEntry(JSON.parse(e.postData.contents));
        break;
      case 'clearQueue':
        result = clearQueue();
        break;

      // ----- Counters -----
      case 'getCounters':
        result = getCounters();
        break;
      case 'getCounter':
        result = getCounter(e.parameter.course, e.parameter.yearLevel);
        break;
      case 'upsertCounter':
        result = upsertCounter(JSON.parse(e.postData.contents));
        break;
      case 'clearCounters':
        result = clearCounters();
        break;

      default:
        result = { error: 'Unknown action: ' + action };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ===== SCHEDULES (Sheet: "Schedules") =====
// Columns: Course | YearLevel | Date | StartTime | EndTime | Status

function getSchedules() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Schedules');
  if (!sheet) return { schedules: [] };

  var data = sheet.getDataRange().getValues();
  var schedules = [];
  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue; // skip empty rows
    schedules.push({
      course: data[i][0],
      yearLevel: data[i][1],
      date: data[i][2],
      startTime: data[i][3],
      endTime: data[i][4],
      status: data[i][5] || 'active',
      _rowIndex: i - 1
    });
  }
  return { schedules: schedules };
}

function addSchedule(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Schedules');
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Schedules');
    sheet.appendRow(['Course', 'YearLevel', 'Date', 'StartTime', 'EndTime', 'Status']);
  }
  sheet.appendRow([data.course, data.yearLevel, data.date, data.startTime, data.endTime, data.status || 'active']);
  return { success: true };
}

function updateSchedule(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Schedules');
  var row = data.rowIndex + 2; // +1 for header, +1 for 1-based index
  sheet.getRange(row, 1, 1, 6).setValues([[data.course, data.yearLevel, data.date, data.startTime, data.endTime, data.status || 'active']]);
  return { success: true };
}

function deleteSchedule(rowIndex) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Schedules');
  sheet.deleteRow(rowIndex + 2); // +1 for header, +1 for 1-based
  return { success: true };
}

// ===== QUEUE (Sheet: "Queue") =====
// Columns: ID | StudentName | StudentID | YearLevel | Course | QueueNumber | Status | RegisteredAt | ServedAt

function getAllQueueEntries() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Queue');
  if (!sheet) return { entries: [] };

  var data = sheet.getDataRange().getValues();
  var entries = [];
  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    entries.push({
      id: data[i][0],
      studentName: data[i][1],
      studentId: data[i][2],
      yearLevel: data[i][3],
      course: data[i][4],
      queueNumber: parseInt(data[i][5], 10) || 0,
      status: data[i][6] || 'waiting',
      registeredAt: data[i][7],
      servedAt: data[i][8] || '',
      _rowIndex: i - 1
    });
  }
  return { entries: entries };
}

function getQueueEntries(course, yearLevel) {
  var all = getAllQueueEntries();
  var filtered = all.entries.filter(function(e) {
    return e.course === course && e.yearLevel === yearLevel;
  });
  return { entries: filtered };
}

function findByStudentId(studentId) {
  var all = getAllQueueEntries();
  var found = null;
  // Convert search term to string for safe comparison
  var searchId = String(studentId).trim();
  
  for (var i = 0; i < all.entries.length; i++) {
    // Compare as strings to handle numeric IDs from Sheet vs string from URL param
    if (String(all.entries[i].studentId).trim() === searchId) {
      found = all.entries[i];
      break;
    }
  }
  return { entry: found };
}

function addQueueEntry(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Queue');
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Queue');
    sheet.appendRow(['ID', 'StudentName', 'StudentID', 'YearLevel', 'Course', 'QueueNumber', 'Status', 'RegisteredAt', 'ServedAt']);
  }
  sheet.appendRow([data.id, data.studentName, data.studentId, data.yearLevel, data.course, data.queueNumber, data.status, data.registeredAt, data.servedAt || '']);
  return { success: true };
}

function updateQueueEntry(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Queue');
  var row = data._rowIndex + 2;
  sheet.getRange(row, 1, 1, 9).setValues([[data.id, data.studentName, data.studentId, data.yearLevel, data.course, data.queueNumber, data.status, data.registeredAt, data.servedAt || '']]);
  return { success: true };
}

function clearQueue() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Queue');
  if (!sheet) return { success: true };
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  return { success: true };
}

// ===== COUNTERS (Sheet: "QueueCounters") =====
// Columns: Course | YearLevel | NextNumber | NowServing

function getCounters() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('QueueCounters');
  if (!sheet) return { counters: [] };

  var data = sheet.getDataRange().getValues();
  var counters = [];
  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    counters.push({
      course: data[i][0],
      yearLevel: data[i][1],
      nextNumber: parseInt(data[i][2], 10) || 1,
      nowServing: parseInt(data[i][3], 10) || 0,
      _rowIndex: i - 1
    });
  }
  return { counters: counters };
}

function getCounter(course, yearLevel) {
  var all = getCounters();
  var found = null;
  for (var i = 0; i < all.counters.length; i++) {
    if (all.counters[i].course === course && all.counters[i].yearLevel === yearLevel) {
      found = all.counters[i];
      break;
    }
  }
  return { counter: found };
}

function upsertCounter(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('QueueCounters');
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('QueueCounters');
    sheet.appendRow(['Course', 'YearLevel', 'NextNumber', 'NowServing']);
  }

  // Find existing row
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (values[i][0] === data.course && values[i][1] === data.yearLevel) {
      sheet.getRange(i + 1, 1, 1, 4).setValues([[data.course, data.yearLevel, data.nextNumber, data.nowServing]]);
      return { success: true };
    }
  }

  // Not found — insert new row
  sheet.appendRow([data.course, data.yearLevel, data.nextNumber, data.nowServing]);
  return { success: true };
}

function clearCounters() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('QueueCounters');
  if (!sheet) return { success: true };
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  return { success: true };
}

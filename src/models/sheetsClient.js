import { google } from 'googleapis';

let sheetsInstance = null;

function getSheets() {
    if (sheetsInstance) return sheetsInstance;

    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsInstance = google.sheets({ version: 'v4', auth });
    return sheetsInstance;
}

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

export async function getRows(sheetName, range = '') {
    const sheets = getSheets();
    const fullRange = range ? `${sheetName}!${range}` : sheetName;
    const res = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: fullRange,
    });
    return res.data.values || [];
}

export async function appendRow(sheetName, values) {
    const sheets = getSheets();
    await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: sheetName,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: { values: [values] },
    });
}

export async function updateRow(sheetName, rowIndex, values) {
    const sheets = getSheets();
    // rowIndex is 0-based data index; +2 for header row and 1-based sheets indexing
    const sheetRow = rowIndex + 2;
    await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${sheetName}!A${sheetRow}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [values] },
    });
}

export async function deleteRow(sheetName, rowIndex) {
    const sheets = getSheets();
    // First get the sheetId (numeric) for this tab name
    const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const sheet = meta.data.sheets.find(s => s.properties.title === sheetName);
    if (!sheet) throw new Error(`Sheet "${sheetName}" not found`);

    const sheetRow = rowIndex + 1; // 0-based for batchUpdate (header is row 0)
    await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
            requests: [{
                deleteDimension: {
                    range: {
                        sheetId: sheet.properties.sheetId,
                        dimension: 'ROWS',
                        startIndex: sheetRow,     // 0-based, inclusive
                        endIndex: sheetRow + 1,   // exclusive
                    },
                },
            }],
        },
    });
}

export async function clearSheet(sheetName) {
    const sheets = getSheets();
    // Clear everything except the header row
    await sheets.spreadsheets.values.clear({
        spreadsheetId: SPREADSHEET_ID,
        range: `${sheetName}!A2:Z`,
        requestBody: {},
    });
}

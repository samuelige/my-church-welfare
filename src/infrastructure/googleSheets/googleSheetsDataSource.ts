import { google } from "googleapis";

const MEMBERS_SHEET = "Members";
const ATTENDANCE_SHEET = "Attendance";

const membersHeader = [
  "memberId",
  "firstName",
  "lastName",
  "phoneNumber",
  "address",
  "age",
  "memberClass",
  "createdAt",
];

const attendanceHeader = [
  "attendanceId",
  "serviceDate",
  "serviceName",
  "memberId",
  "firstName",
  "lastName",
  "memberClass",
  "phoneNumber",
  "status",
  "notificationStatus",
  "updatedAt",
];

// Pattern: Adapter
export const googleSheetsMetadata = {
  sheets: {
    members: MEMBERS_SHEET,
    attendance: ATTENDANCE_SHEET,
  },
  headers: {
    members: membersHeader,
    attendance: attendanceHeader,
  },
} as const;

export type GoogleSheetsDataSource = ReturnType<typeof createGoogleSheetsDataSource>;

export function createGoogleSheetsDataSource() {
  const getSpreadsheetId = () => {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    if (!spreadsheetId) {
      throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set.");
    }
    return spreadsheetId;
  };

  const getAuth = () => {
    const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replaceAll(
      String.raw`\n`,
      "\n"
    );

    if (!clientEmail || !privateKey) {
      throw new Error(
        "Google service account credentials are missing. Set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY."
      );
    }

    return new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
  };

  const getSheetsApi = async () => {
    const auth = getAuth();
    await auth.authorize();
    return google.sheets({ version: "v4", auth });
  };

  const ensureHeader = async (sheetName: string, header: string[]) => {
    const sheets = await getSheetsApi();
    const spreadsheetId = getSpreadsheetId();
    const range = `${sheetName}!1:1`;
    const read = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    const row = read.data.values?.[0] ?? [];

    if (row.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range,
        valueInputOption: "RAW",
        requestBody: { values: [header] },
      });
    }
  };

  const ensureStructure = async () => {
    const sheets = await getSheetsApi();
    const spreadsheetId = getSpreadsheetId();

    const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
    const existingNames = new Set(
      spreadsheet.data.sheets
        ?.map((s) => s.properties?.title)
        .filter(Boolean) as string[]
    );

    const requests: Array<{ addSheet: { properties: { title: string } } }> = [];
    if (!existingNames.has(MEMBERS_SHEET)) {
      requests.push({ addSheet: { properties: { title: MEMBERS_SHEET } } });
    }
    if (!existingNames.has(ATTENDANCE_SHEET)) {
      requests.push({ addSheet: { properties: { title: ATTENDANCE_SHEET } } });
    }

    if (requests.length > 0) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests },
      });
    }

    await ensureHeader(MEMBERS_SHEET, membersHeader);
    await ensureHeader(ATTENDANCE_SHEET, attendanceHeader);
  };

  const readSheet = async (sheetName: string): Promise<string[][]> => {
    const sheets = await getSheetsApi();
    const spreadsheetId = getSpreadsheetId();
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
    });
    return result.data.values ?? [];
  };

  const appendRow = async (sheetName: string, row: (string | number)[]) => {
    const sheets = await getSheetsApi();
    const spreadsheetId = getSpreadsheetId();
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
      valueInputOption: "RAW",
      requestBody: { values: [row] },
    });
  };

  const updateRow = async (sheetName: string, rowNumber: number, row: (string | number)[]) => {
    const sheets = await getSheetsApi();
    const spreadsheetId = getSpreadsheetId();
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A${rowNumber}:Z${rowNumber}`,
      valueInputOption: "RAW",
      requestBody: { values: [row] },
    });
  };

  return {
    ensureStructure,
    readSheet,
    appendRow,
    updateRow,
  };
}

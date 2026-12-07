/**
 * Inventory hot sheet, step 2 of 2: an Office Script (Excel on the web).
 *
 * Runs on a fresh copy of a blank template workbook in the shared
 * "Hot sheets" folder, never on the export. Writes the approved rows from
 * step 1 to a single "Hot Sheet" tab, removes every other tab, then reads the
 * file back and returns its tab names and header so the flow can check the
 * file a salesperson will actually open.
 */

type Cell = string | number | boolean;

const APPROVED = ["Community", "Address", "Plan", "Bd/Ba", "SqFt", "Ready", "Price", "Incentive"];

function main(workbook: ExcelScript.Workbook, header: string, rows: string): {
  sheets: string; header: string; homes: number;
} {
  const head = JSON.parse(header) as string[];
  const body = JSON.parse(rows) as Cell[][];
  if (JSON.stringify(head) !== JSON.stringify(APPROVED)) {
    throw new Error(`Header is not the approved hot-sheet columns: ${head.join(", ")}`);
  }

  // Start clean: one new tab, every other tab removed.
  const old = workbook.getWorksheet("Hot Sheet");
  if (old) old.setName("Hot Sheet (old)");
  const out = workbook.addWorksheet("Hot Sheet");
  workbook.getWorksheets()
    .filter((ws) => ws.getName() !== "Hot Sheet")
    .forEach((ws) => ws.delete());

  const all: Cell[][] = [head, ...body];
  const grid = out.getRange("A1").getResizedRange(all.length - 1, head.length - 1);
  grid.setValues(all);

  // Phone-friendly: frozen header, wrapped text, narrow columns, readable prices.
  out.getFreezePanes().freezeRows(1);
  grid.getFormat().setWrapText(true);
  grid.getFormat().setVerticalAlignment(ExcelScript.VerticalAlignment.top);
  out.getRange("A1:H1").getFormat().getFont().setBold(true);
  [90, 120, 60, 45, 50, 75, 70, 110].forEach((w, i) =>
    out.getCell(0, i).getEntireColumn().getFormat().setColumnWidth(w));
  if (body.length > 0) {
    out.getRange(`G2:G${body.length + 1}`).setNumberFormatLocal("$#,##0");
    out.getRange(`E2:E${body.length + 1}`).setNumberFormatLocal("#,##0");
  }
  out.activate();

  // Read back what is now in the file.
  const sheets = workbook.getWorksheets().map((ws) => ws.getName());
  const written = out.getRange("A1:H1").getValues()[0].map((v) => String(v));
  return { sheets: JSON.stringify(sheets), header: JSON.stringify(written), homes: body.length };
}

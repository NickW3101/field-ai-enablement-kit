/**
 * Inventory hot sheet: an Office Script (Excel on the web).
 *
 * Clean-room rebuild for this kit. It is NOT the original D.R. Horton macro
 * (that was Excel VBA and is not published), and it holds no employer code,
 * fields or data. The sample export it reads is synthetic.
 *
 * Reads the raw inventory export on the "Export" tab and writes a phone-width
 * "Hot Sheet" tab: available homes only, red fields removed, soonest-ready first.
 * Returns a summary that the Power Automate flow posts with the link.
 */

// Columns the hot sheet shows, in order, and the export header each comes from.
const SHOW: [string, string][] = [
  ["Community", "Community"],
  ["Address", "Address"],
  ["Plan", "Plan"],
  ["Bd/Ba", ""], // built from Beds and Baths
  ["SqFt", "SqFt"],
  ["Ready", ""], // "Now" when Complete, else the estimated completion date
  ["Price", "Current Price"],
  ["Incentive", "Incentive"],
];

// Red fields per the data-handling sheet: never copied to a sheet that goes to a phone.
const RED = ["Internal Notes", "Lockbox Code"];
// Only these statuses belong on a hot sheet.
const AVAILABLE = ["Complete", "Under Construction", "Started"];

type Cell = string | number | boolean;

interface HotSheet {
  header: string[];
  rows: Cell[][];
  dropped: string[];
  skipped: number;
}

function buildHotSheet(values: Cell[][]): HotSheet {
  const head = values[0].map((h) => String(h).trim());
  const col = (name: string): number => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`Export is missing the "${name}" column`);
    return i;
  };
  const c = {
    community: col("Community"), address: col("Address"), plan: col("Plan"),
    beds: col("Beds"), baths: col("Baths"), sqft: col("SqFt"), status: col("Status"),
    done: col("Est Completion"), price: col("Current Price"), incentive: col("Incentive"),
  };
  const dropped = RED.filter((r) => head.indexOf(r) >= 0);

  const body = values.slice(1).filter((r) => r.some((v) => String(v).trim() !== ""));
  const keep = body.filter((r) => AVAILABLE.indexOf(String(r[c.status]).trim()) >= 0);

  // Excel hands dates back as serial numbers (days since 1899-12-30) as often
  // as text; normalize both to ISO so sorting is chronological and the sheet
  // shows a date, never a raw serial like 46407.
  const toISODate = (v: Cell): string => {
    if (typeof v === "number" && v > 20000 && v < 80000) {
      return new Date(Date.UTC(1899, 11, 30) + v * 86400000).toISOString().slice(0, 10);
    }
    const s = String(v).trim();
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : s;
  };

  const readyKey = (r: Cell[]): string =>
    String(r[c.status]).trim() === "Complete" ? "0000-00-00" : toISODate(r[c.done]);

  keep.sort((a, b) =>
    String(a[c.community]).localeCompare(String(b[c.community])) ||
    readyKey(a).localeCompare(readyKey(b)) ||
    Number(a[c.price]) - Number(b[c.price]));

  const rows = keep.map((r) => [
    r[c.community], r[c.address], r[c.plan],
    `${r[c.beds]}/${r[c.baths]}`,
    Number(r[c.sqft]),
    String(r[c.status]).trim() === "Complete" ? "Now" : toISODate(r[c.done]),
    Number(r[c.price]),
    r[c.incentive] === "" ? "-" : r[c.incentive],
  ]);

  return { header: SHOW.map((s) => s[0]), rows, dropped, skipped: body.length - keep.length };
}

function main(workbook: ExcelScript.Workbook): { homes: number; skipped: number; dropped: string } {
  const src = workbook.getWorksheet("Export");
  if (!src) throw new Error('No "Export" tab. Paste the raw inventory export there first.');
  const sheet = buildHotSheet(src.getUsedRange().getValues() as Cell[][]);

  const old = workbook.getWorksheet("Hot Sheet");
  if (old) old.delete();
  const out = workbook.addWorksheet("Hot Sheet");

  const all: Cell[][] = [sheet.header, ...sheet.rows];
  const grid = out.getRange("A1").getResizedRange(all.length - 1, sheet.header.length - 1);
  grid.setValues(all);

  // Phone-friendly: frozen header, wrapped text, narrow columns, readable prices.
  out.getFreezePanes().freezeRows(1);
  grid.getFormat().setWrapText(true);
  grid.getFormat().setVerticalAlignment(ExcelScript.VerticalAlignment.top);
  out.getRange("A1:H1").getFormat().getFont().setBold(true);
  [90, 120, 60, 45, 50, 75, 70, 110].forEach((w, i) =>
    out.getCell(0, i).getEntireColumn().getFormat().setColumnWidth(w));
  if (sheet.rows.length > 0) {
    out.getRange(`G2:G${sheet.rows.length + 1}`).setNumberFormatLocal("$#,##0");
    out.getRange(`E2:E${sheet.rows.length + 1}`).setNumberFormatLocal("#,##0");
  }
  out.activate();

  return { homes: sheet.rows.length, skipped: sheet.skipped, dropped: sheet.dropped.join(", ") };
}

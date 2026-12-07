/**
 * Inventory hot sheet, step 1 of 2: an Office Script (Excel on the web).
 *
 * Runs on the raw inventory export, which stays in a restricted folder.
 * Reads the "Export" tab, keeps available homes, and returns only the eight
 * approved columns as JSON. It does not change the export file.
 * Step 2 (publish-hot-sheet.ts) writes those rows into a separate workbook.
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

// Red fields per the data-handling sheet. They are never in the returned rows.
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

  const readyKey = (r: Cell[]): string =>
    String(r[c.status]).trim() === "Complete" ? "0000-00-00" : String(r[c.done]);

  keep.sort((a, b) =>
    String(a[c.community]).localeCompare(String(b[c.community])) ||
    readyKey(a).localeCompare(readyKey(b)) ||
    Number(a[c.price]) - Number(b[c.price]));

  const rows = keep.map((r) => [
    r[c.community], r[c.address], r[c.plan],
    `${r[c.beds]}/${r[c.baths]}`,
    Number(r[c.sqft]),
    String(r[c.status]).trim() === "Complete" ? "Now" : String(r[c.done]),
    Number(r[c.price]),
    r[c.incentive] === "" ? "-" : r[c.incentive],
  ]);

  return { header: SHOW.map((s) => s[0]), rows, dropped, skipped: body.length - keep.length };
}

function main(workbook: ExcelScript.Workbook): {
  header: string; rows: string; homes: number; skipped: number; dropped: string;
} {
  const src = workbook.getWorksheet("Export");
  if (!src) throw new Error('No "Export" tab. Paste the raw inventory export there first.');
  const sheet = buildHotSheet(src.getUsedRange().getValues() as Cell[][]);

  return {
    header: JSON.stringify(sheet.header),
    rows: JSON.stringify(sheet.rows),
    homes: sheet.rows.length,
    skipped: sheet.skipped,
    dropped: sheet.dropped.join(", "),
  };
}

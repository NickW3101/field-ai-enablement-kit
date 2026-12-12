# Power Platform: inventory hot sheet

A clean-room Power Automate and Office Scripts version of the [hot-sheet macro case](../hot-sheet-macro-case.md): a raw inventory export goes in, and a phone-width sheet the team can open offline comes out. Then the flow posts the link to the sales channel.

**What this is not.** It is not the original macro. That was Excel VBA, it is not published, and no D.R. Horton code, field names, or data are here. The [sample export](sample-inventory-export.csv) is synthetic: Sample Creek and Meadow Bend are invented, and so are the addresses.

## Files

| File | What it does |
| :--- | :--- |
| [hot-sheet.ts](hot-sheet.ts) | Office Script for Excel on the web. Reads the **Export** tab and writes a **Hot Sheet** tab. |
| [sample-inventory-export.csv](sample-inventory-export.csv) | Eight synthetic homes, including two red columns the script must drop. |

## What the script does

1. It keeps only homes that are Complete, Under Construction, or Started. Sold homes are left out.
2. It leaves the red columns, **Internal Notes** and **Lockbox Code**, out of the Hot Sheet tab, per the [data-handling sheet](../data-handling-sheet.md). The script does not scrub the workbook: the raw **Export** tab, red columns included, is still in the same file. Delete the Export tab (or copy the Hot Sheet tab into a fresh workbook) before the file goes anywhere the raw export should not.
3. It sorts each community soonest-ready first ("Now" for Complete), then by price.
4. It writes eight narrow columns: Community, Address, Plan, Bd/Ba, SqFt, Ready, Price, and Incentive. The header is frozen, text wraps, and prices are formatted.
5. It returns `{ homes, skipped, dropped }` to the flow.

On the sample export, it writes 7 homes, skips 1 sold home, and drops `Internal Notes, Lockbox Code`.

## The flow

A Power Automate cloud flow with four steps:

| Step | Connector and action | Setting |
| :--- | :--- | :--- |
| 1. Trigger | SharePoint: **When a file is created in a folder** | The team's *Inventory exports* folder. The export's first tab is named **Export**. |
| 2. Build the sheet | Excel Online (Business): **Run script** | File: the trigger's file. Script: *Hot sheet*. |
| 3. Check | **Condition** | `homes` is greater than 0. If it isn't, notify the owner instead of the channel. |
| 4. Share | Microsoft Teams: **Post message in a chat or channel** | "Hot sheet is ready: `homes` homes, `skipped` skipped. Removed: `dropped`." Include a link to the file. |

To use the sheet without cell signal, open it once in the Excel or OneDrive mobile app and mark it available offline.

## Why it's built this way

It follows the rules on the [profile](https://github.com/NickW3101):

- **The 60-second rule.** The salesperson opens one file on a phone. There is no new login and no new app.
- **Exact numbers and one source.** Prices come straight from the export, and the script never edits them.
- **One clean view.** A wide raw export becomes eight columns.

## How it was checked

The script type-checks under strict TypeScript. Its transform was run against the sample export, and none of the red values appear in the Hot Sheet tab it writes (they remain on the raw Export tab, as noted above). It has not been run in a Microsoft 365 tenant from this repo, so the first real run should be on a copy of the export.

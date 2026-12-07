# Power Platform: the phone-ready hot sheet

A Power Automate flow and two Office Scripts that turn the raw weekly inventory export into a narrow sheet a salesperson can open on a phone, then post the link to the sales channel. It rebuilds the idea behind my original Excel macro on the [synthetic sample export](sample-inventory-export.csv).

The export stays in a restricted folder. Salespeople get a separate workbook that holds only the eight approved columns.

## Files

| File | What it does |
| :--- | :--- |
| [hot-sheet.ts](hot-sheet.ts) | Step 1. Reads the **Export** tab, keeps available homes, and returns the approved columns as JSON. It does not change the export. |
| [publish-hot-sheet.ts](publish-hot-sheet.ts) | Step 2. Runs on a fresh copy of a blank template, writes one **Hot Sheet** tab, removes every other tab, then reads the file back and returns its tab names and header. |
| [sample-inventory-export.csv](sample-inventory-export.csv) | Eight homes, including the two red columns the flow must keep out. |

## What step 1 keeps

1. Homes that are Complete, Under Construction, or Started. Sold homes are skipped.
2. Eight columns: Community, Address, Plan, Bd/Ba, SqFt, Ready, Price, and Incentive. **Internal Notes** and **Lockbox Code** are never copied, per the [data-handling sheet](../templates/data-handling-sheet.md).
3. Each community sorted soonest-ready first ("Now" for Complete), then by price.

On the sample export, it returns 7 homes, skips 1 sold home, and leaves out `Internal Notes, Lockbox Code`.

## The flow

| Step | Connector and action | Setting |
| :--- | :--- | :--- |
| 1. Trigger | SharePoint: **When a file is created in a folder** | The restricted *Inventory exports* folder. Only the owner can open it. |
| 2. Read | Excel Online (Business): **Run script** | File: the trigger's file. Script: *hot-sheet*. |
| 3. New file | SharePoint: **Copy file** | Copy *Hot sheet template.xlsx* (one blank tab) to the shared *Hot sheets* folder as `Hot Sheet yyyy-MM-dd.xlsx`. |
| 4. Write | Excel Online (Business): **Run script** | File: the copy from step 3. Script: *publish-hot-sheet*, with `header` and `rows` from step 2. |
| 5. Check the published file | **Condition** | `sheets` equals `["Hot Sheet"]` and `header` equals the eight approved columns. If not, delete the copy, notify the owner, and stop. |
| 6. Share | Microsoft Teams: **Post message in a chat or channel** | "Hot sheet is ready: `homes` homes." Link to the file from step 3. |

The check in step 5 reads the file the salesperson will open, after it is written. If a red column or an extra tab ever reaches it, nothing is posted.

To use the sheet without cell signal, open it once in the Excel or OneDrive mobile app and mark it available offline.

## Testing it

The step 1 transform was run against the sample export, and no red value appears in its output. The flow has not been run in a Microsoft 365 tenant yet, so the first run should use a copy of a real export in a test folder.

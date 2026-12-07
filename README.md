# The weekly inventory hot sheet

When I sold homes for D.R. Horton in DFW-West, our weekly inventory sheet came out of DHI Sales as a raw Excel export. I wrote a macro so I could read it on my phone even when I had no cell signal. I showed it to other salespeople. Six adopted it.

That experience gave me an idea. Could AI help a salesperson answer "What changed since last week?" before calling a Realtor back? Ordinary code finds the exact changes between two weekly exports. AI puts only those verified changes into plain English, and a field reviewer checks the summary before it goes out.

All homes, communities, and figures in this repo are synthetic.

## Worked example

Two weekly exports: [Nov 30](weekly-changes/export-2026-11-30.csv) and [Dec 7](weekly-changes/export-2026-12-07.csv). Each has 8 to 9 homes, including the Internal Notes and Lockbox Code columns a real export carries.

### 1. Code finds the exact changes

```
cd weekly-changes
python3 whats_changed.py export-2026-11-30.csv export-2026-12-07.csv
```

[`whats_changed.py`](weekly-changes/whats_changed.py) matches homes on community and lot. It compares four fields: status, estimated completion, price, and incentive. It reads no other columns, so notes and lockbox codes never reach the AI. Its output is [`changes.md`](weekly-changes/changes.md):

```
## Meadow Bend
- 215 Larkspur Ln (Lot 3, Birch): Incentive: "$5k toward closing costs" → none
- 223 Larkspur Ln (Lot 5, Aspen): Sold (was Complete, $379,990)
- 239 Larkspur Ln (Lot 9, Birch): New listing: Started, est. completion 2027-04-15, $334,990, incentive none
- 251 Larkspur Ln (Lot 12, Cedar): Incentive: none → "$7,500 toward closing costs"

## Sample Creek
- 1402 Quail Run Trl (Lot 14, Aspen): Price: $384,990 → $374,990 (-$10,000)
- 1418 Quail Run Trl (Lot 22, Birch): Status: Under Construction → Complete
```

Three homes did not change and are left out.

### 2. AI writes it in plain English

The AI gets `changes.md` and one narrow [prompt](weekly-changes/prompt.md): one line per home, keep every address, price, and date exactly, add nothing. Its [draft](weekly-changes/draft.md), next to the source rows:

| Home | Nov 30 export | Dec 7 export | AI draft |
| :--- | :--- | :--- | :--- |
| 1402 Quail Run Trl | Complete · $384,990 | Complete · $374,990 | Price dropped $10,000, now $374,990. |
| 1418 Quail Run Trl | Under Construction | Complete | Now complete. |
| 223 Larkspur Ln | Complete · $379,990 | Sold | Sold. |
| 239 Larkspur Ln | (not listed) | Started · 2027-04-15 · $334,990 | New listing, a Birch plan that has started, est. completion 2027-04-15, $334,990. |
| 251 Larkspur Ln | No incentive | $7,500 toward closing costs | Now has $7,500 toward closing costs. |
| 215 Larkspur Ln | $5k toward closing costs | No incentive | The $5k toward closing costs has ended. |

### 3. Code checks the draft, then a person does

[`check_draft.py`](weekly-changes/check_draft.py) confirms that every price, amount, and date in the draft matches that same home in `changes.md`, and that no changed home was skipped.

```
$ python3 check_draft.py draft.md
PASS: 6 homes and 6 prices, amounts, and dates match changes.md
```

Change one price and drop one home, and it stops the draft:

```
$ sed 's/374,990/364,990/; /223 Larkspur/d' draft.md > bad.md
$ python3 check_draft.py bad.md
FAIL
  line 4: $364,990 does not match 1402 Quail Run Trl
  missing: 223 Larkspur Ln changed but is not in the draft
```

The check catches wrong numbers and missing homes. A field reviewer still reads the wording against the table above before the note goes out.

## The hot sheet itself

[`power-platform/`](power-platform/) rebuilds the phone-ready sheet with Power Automate and Office Scripts. The raw export stays in a restricted folder, and salespeople get a separate workbook with only the eight approved columns. The flow checks that published file before it posts the link.

## Training materials

[Data-handling sheet, role prompts, a 45-minute workshop, office hours, a champion starter, and an adoption scorecard](templates/).

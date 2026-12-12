# Field AI Enablement Kit

**A field kit for getting frontline teams to actually use AI tools: a 45-minute workshop, a one-page adoption scorecard, and the rules for what data can go in.**

**Start here:** read the [data-handling sheet](data-handling-sheet.md) first, then run the [45-minute workshop](workshop-45.md).

Written for distributed, compliance-sensitive frontline teams. Homebuilding and mortgage are the worked vertical: every example comes from a sales floor, a branch, or a jobsite, and the pattern transfers to any team that handles customer data in the field.

> **What is real here, and what is not:** the kit is built from two things I did in the field (see [Where the kit came from](#where-the-kit-came-from)). The pages are templates and the examples are synthetic. It does not document an enterprise rollout, a Copilot admin program, or a champion network that has already run, and the sample scorecard numbers are invented and labeled where they appear.

## The cycle

```mermaid
flowchart LR
    A[Print the data-handling sheet] --> B[Run the 45-minute workshop]
    B --> C[Hold office hours the next week]
    C --> D[Write the week on the scorecard]
    D --> A
```

The cycle follows the sequence change teams map to ADKAR: the data-handling sheet builds awareness of what is at risk, the workshop builds knowledge, office hours and the champion build ability on real tasks, and the scorecard and the 30-60-90 plan supply the reinforcement that keeps a habit from fading.

## How this fits the full system

This kit is the human process. The [governed AI workflow hub](https://github.com/NickW3101/governed-ai-workflow-hub) is the same discipline as code: a source-of-truth gate and a sanitizer that enforce the rules this kit teaches. The [Regulation Z / TRID reference card](https://github.com/NickW3101/regulation-z-trid-reference-card) is the same format, a one-page job aid coached on a live file, applied to regulated mortgage work.

## Where the kit came from

The kit draws on two things I did in the field.

- Six D.R. Horton salespeople adopted an Excel macro that formatted the weekly DFW-West inventory hot sheet. The macro used the raw DHI Sales export. Microsoft Dynamics was separate.
- Division management chose me to train and mentor eight new sales hires through in-field coaching on buyer discovery, follow-up, and CRM discipline.

[The hot-sheet macro case](hot-sheet-macro-case.md) gives the details. I used those two examples to write templates a field team can try.

## What's in the kit

| Page | Use |
| :--- | :--- |
| [Data-handling sheet](data-handling-sheet.md) | Check whether the data is red, yellow, or green before pasting it into a tool. |
| [Role prompts](role-prompts.md) | Sales, mortgage, construction, and warranty. Each prompt ends with a check before you send. |
| [45-minute workshop](workshop-45.md) | Run it in person in one sitting at the model home or branch. |
| [Office hours](office-hours.md) | A 30-minute standing format for drafts that already passed the color check. |
| [Champion starter](champion-starter.md) | What one credible peer does in the first two weeks. |
| [Resistance and coaching](resistance-and-coaching.md) | The four resistance patterns a manager actually hears, and the ten-minute coaching loop that answers them. |
| [Skill checks and reinforcement](skill-checks-and-reinforcement.md) | Observable pass criteria before and after the workshop, and the 30-60-90 plan that keeps the habit. |
| [Adoption scorecard](adoption-scorecard.md) | Weekly active users, use cases per person, minutes saved, quality checks. |
| [Hot-sheet macro case](hot-sheet-macro-case.md) | How six salespeople adopted the Excel macro. |
| [Power Platform hot sheet](power-platform/) | A clean-room Power Automate and Office Scripts rebuild of that case, on synthetic data. |

## How to use it

1. Print the data-handling sheet and leave it where the team already stands.
2. Pick one role prompt. Run the workshop once, on a synthetic example if the real file is red. (The color check is the sheet's red, yellow, or green sort. Nothing gets pasted until a task has one.)
3. Hold office hours the following week. Write the result on the scorecard.
4. Ask a peer who already does the job to use the starter guide. This is a role a peer can take on within the team, with no headcount plan.

## What one cycle gives you

After one cycle, the manager has a scorecard filled in from the team's own work, and a decision to make with it: expand the use case, coach the gap the skill check showed, or stop. The next cycle starts from those numbers, not from a new announcement.

---
Part of Nick Windham's portfolio: [github.com/NickW3101](https://github.com/NickW3101)

"""Check an AI-written summary against changes.md before anyone sends it.

    python3 check_draft.py draft.md

For every line of the draft that names a home, each price, dollar amount,
and date on that line must appear in that same home's entry in changes.md.
Every home in changes.md must also appear in the draft. Anything else fails.
Standard library only.
"""

import os
import re
import sys

ADDRESS = re.compile(r"\b\d{2,5} [A-Z][a-z]+(?: [A-Z][a-z]+)* (?:Trl|Ln|Dr|St|Ct|Way|Rd)\b")
FACT = re.compile(r"\$\d{1,3}(?:,\d{3})*k?|\b\d{4}-\d{2}-\d{2}\b")


def entries(changes_text):
    """Map each address in changes.md to the text of its entry."""
    found, current = {}, None
    for line in changes_text.splitlines():
        m = ADDRESS.search(line)
        if line.startswith("- ") and m:
            current = m.group(0)
            found[current] = line
        elif line.startswith("  - ") and current:
            found[current] += "\n" + line
        else:
            current = None
    return found


def check(draft_text, changes_text):
    known = entries(changes_text)
    problems, checked, seen = [], 0, set()
    for n, line in enumerate(draft_text.splitlines(), 1):
        addresses = ADDRESS.findall(line)
        facts = FACT.findall(line)
        for a in addresses:
            if a not in known:
                problems.append(f"line {n}: {a} is not in changes.md")
            seen.add(a)
        source = "\n".join(known.get(a, "") for a in addresses) if addresses else changes_text
        for fact in facts:
            checked += 1
            if fact not in source:
                where = " and ".join(addresses) if addresses else "changes.md"
                problems.append(f"line {n}: {fact} does not match {where}")
    for a in known:
        if a not in seen:
            problems.append(f"missing: {a} changed but is not in the draft")
    return problems, checked, len(seen)


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: python3 check_draft.py DRAFT.md")
    here = os.path.dirname(os.path.abspath(__file__))
    with open(sys.argv[1], encoding="utf-8") as f:
        draft = f.read()
    with open(os.path.join(here, "changes.md"), encoding="utf-8") as f:
        changes = f.read()
    problems, facts, homes = check(draft, changes)
    if problems:
        print("FAIL")
        for p in problems:
            print("  " + p)
        sys.exit(1)
    print(f"PASS: {homes} homes and {facts} prices, amounts, and dates match changes.md")


if __name__ == "__main__":
    main()

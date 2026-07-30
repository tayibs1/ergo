#!/usr/bin/env python3
"""
Build index.html from the verified question bank and the app template.

Run from the repository root:

    python3 build/build.py

The two bank scripts assert their own answers, so a wrong answer fails the
build rather than shipping. Nothing here is written by hand: graph traversals,
shortest paths, digit-sum counts, Collatz chain lengths, prime factorisations
and expectation values are all recomputed at build time.
"""

import json
import pathlib
import runpy
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
BUILD = ROOT / "build"


def run_bank(script: str) -> list:
    """Execute a bank script in its own directory and return the questions."""
    out = BUILD / (pathlib.Path(script).stem + ".json")
    if out.exists():
        out.unlink()
    cwd = pathlib.Path.cwd()
    try:
        import os
        os.chdir(BUILD)
        runpy.run_path(str(BUILD / script), run_name="__main__")
    finally:
        import os
        os.chdir(cwd)
    if not out.exists():
        sys.exit(f"error: {script} produced no output")
    return json.loads(out.read_text())


def validate(bank: list) -> None:
    """Fail the build on any malformed or self-inconsistent question."""
    def norm(v):
        return "".join(str(v).strip().lower().split()).replace(",", "").replace("£", "").replace("$", "").replace("%", "")

    problems = []
    seen_ids = set()
    for q in bank:
        if q["id"] in seen_ids:
            problems.append(f"{q['id']}: duplicate id")
        seen_ids.add(q["id"])
        for field in ("id", "cat", "q", "type", "w", "tech", "secs", "disp"):
            if q.get(field) in (None, ""):
                problems.append(f"{q['id']}: missing {field}")
        t = q["type"]
        if t == "mc":
            if not q.get("opts"):
                problems.append(f"{q['id']}: multiple choice with no options")
            elif not isinstance(q["a"], int) or not 0 <= q["a"] < len(q["opts"]):
                problems.append(f"{q['id']}: answer index out of range")
        elif t == "num":
            if not isinstance(q["a"], (int, float)):
                problems.append(f"{q['id']}: numeric answer is not a number")
            elif q["tol"] == 0 and not float(q["a"]).is_integer():
                problems.append(f"{q['id']}: non-integer answer with zero tolerance")
        elif t == "text":
            accepted = q.get("alts") or [q["a"]]
            if not any(norm(x) == norm(q["a"]) for x in accepted):
                problems.append(f"{q['id']}: canonical answer not accepted by its own matcher")
        elif t != "self":
            problems.append(f"{q['id']}: unknown type {t}")

    if problems:
        for p in problems:
            print("  " + p, file=sys.stderr)
        sys.exit(f"error: {len(problems)} validation problem(s)")


def main() -> None:
    bank = run_bank("bank_part1.py") + run_bank("bank_part2.py")
    for i, q in enumerate(bank):
        q["id"] = "q%03d" % i

    validate(bank)

    template = (BUILD / "template.html").read_text()
    html = (
        template
        .replace("__BANK__", json.dumps(bank, separators=(",", ":")))
        .replace("__TECH__", (BUILD / "techniques.json").read_text().strip())
        .replace("__METHOD__", (BUILD / "methods.json").read_text().strip())
    )
    for placeholder in ("__BANK__", "__TECH__", "__METHOD__"):
        if placeholder in html:
            sys.exit(f"error: {placeholder} was not substituted")

    (ROOT / "index.html").write_text(html)

    from collections import Counter
    counts = Counter(q["cat"] for q in bank)
    print(f"built index.html  ({len(html) / 1024:.1f} KB)")
    print(f"  {len(bank)} questions verified: " + ", ".join(f"{k} {v}" for k, v in sorted(counts.items())))
    print(f"  {sum(1 for q in bank if q['type'] != 'self')} auto-graded, "
          f"{sum(1 for q in bank if q['type'] == 'self')} self-marked")


if __name__ == "__main__":
    main()

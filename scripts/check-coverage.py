#!/usr/bin/env python3
"""Enforce a minimum Solidity coverage from an LCOV report.

Why this exists
---------------
``forge coverage --report lcov`` writes lcov.info but does not print coverage
percentages, and codecov/codecov-action@v4 needs a repository upload token.
When that token is missing the upload fails; with ``fail_ci_if_error: false``
the failure used to be swallowed and CI stayed green with no coverage data at
all -- so the "coverage >= 90%" promise in the docs was never verified.

This script reads the local lcov.info (no network / external service needed),
prints the numbers to the build log and the GitHub job summary, and fails the
job when coverage drops below the configured thresholds. A zero threshold means
"report only", which is useful when first establishing a baseline.

Usage
-----
    python3 scripts/check-coverage.py lcov.info \
        --min-lines 90 --min-branches 80 \
        --summary "$GITHUB_STEP_SUMMARY"
"""

import argparse
import os
import sys

KEYS = ("LF", "LH", "BRF", "BRH")


def parse_lcov(path):
    totals = {key: 0 for key in KEYS}
    per_file = []
    current = None

    with open(path, "r", encoding="utf-8", errors="replace") as handle:
        for raw in handle:
            line = raw.strip()
            if line.startswith("SF:"):
                current = {"path": line[3:], "LF": 0, "LH": 0, "BRF": 0, "BRH": 0}
                continue
            if current is not None:
                for key in KEYS:
                    prefix = key + ":"
                    if line.startswith(prefix):
                        try:
                            value = int(line[len(prefix):])
                        except ValueError:
                            break
                        current[key] = value
                        totals[key] += value
                        break
            if line == "end_of_record" and current is not None:
                per_file.append(current)
                current = None

    if current is not None:
        per_file.append(current)
    return totals, per_file


def percent(hit, found):
    if not found:
        return None
    return 100.0 * hit / found


def fmt(value, hit, found):
    if value is None:
        return "n/a (0/{})".format(found)
    return "{:.2f}% ({}/{})".format(value, hit, found)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lcov", help="path to lcov.info")
    parser.add_argument("--min-lines", type=float, default=0.0,
                        help="minimum line coverage in percent; 0 = report only")
    parser.add_argument("--min-branches", type=float, default=0.0,
                        help="minimum branch coverage in percent; 0 = report only")
    parser.add_argument("--summary", default=None,
                        help="append a markdown table to this file (GITHUB_STEP_SUMMARY)")
    args = parser.parse_args()

    if not os.path.isfile(args.lcov):
        print("::error::LCOV report not found: {}".format(args.lcov))
        return 1

    totals, per_file = parse_lcov(args.lcov)
    line_pct = percent(totals["LH"], totals["LF"])
    branch_pct = percent(totals["BRH"], totals["BRF"])

    print("LCOV report: {} ({} source files)".format(args.lcov, len(per_file)))
    print("Line coverage:   {}".format(fmt(line_pct, totals["LH"], totals["LF"])))
    print("Branch coverage: {}".format(fmt(branch_pct, totals["BRH"], totals["BRF"])))
    for entry in per_file:
        p = percent(entry["LH"], entry["LF"])
        print("  {:<55} {}".format(entry["path"], fmt(p, entry["LH"], entry["LF"])))

    failures = []
    if totals["LF"] == 0:
        failures.append("no line coverage data found in the LCOV report")
    elif args.min_lines > 0 and (line_pct + 1e-9) < args.min_lines:
        failures.append("line coverage {:.2f}% is below the required {:.2f}%".format(
            line_pct, args.min_lines))

    if args.min_branches > 0:
        if totals["BRF"] == 0:
            print("::warning::LCOV report has no branch counters; branch threshold is not enforced")
        elif (branch_pct + 1e-9) < args.min_branches:
            failures.append("branch coverage {:.2f}% is below the required {:.2f}%".format(
                branch_pct, args.min_branches))

    status_lines = "PASS" if not failures else "FAIL"
    if args.summary:
        with open(args.summary, "a", encoding="utf-8") as fh:
            fh.write("\n## Solidity coverage\n\n")
            fh.write("| Metric | Hit | Total | Coverage | Required | Result |\n")
            fh.write("|---|---:|---:|---:|---:|---|\n")
            fh.write("| Lines | {} | {} | {} | {} | {} |\n".format(
                totals["LH"], totals["LF"], fmt(line_pct, totals["LH"], totals["LF"]),
                "{:.2f}%".format(args.min_lines) if args.min_lines > 0 else "report only",
                status_lines))
            fh.write("| Branches | {} | {} | {} | {} | {} |\n".format(
                totals["BRH"], totals["BRF"], fmt(branch_pct, totals["BRH"], totals["BRF"]),
                "{:.2f}%".format(args.min_branches) if args.min_branches > 0 else "report only",
                "n/a" if totals["BRF"] == 0 else status_lines))
            fh.write("\nGenerated from `lcov.info` by `scripts/check-coverage.py`; "
                     "does not depend on Codecov.\n")

    for message in failures:
        print("::error::" + message)
    if failures:
        return 1
    print("Coverage check passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

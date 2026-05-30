#!/usr/bin/env python3
"""Extract a verified policy-oriented subset of NFHS-6 fact-sheet indicators."""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path


INDICATORS = {
    7: "health_insurance",
    12: "women_schooling",
    14: "women_internet",
    16: "child_marriage",
    18: "tfr",
    30: "anc4",
    33: "ifa180",
    35: "institutional_births",
    44: "vaccination",
    68: "adequate_diet",
    69: "stunting",
    70: "wasting",
    72: "underweight",
    76: "women_overweight",
    80: "women_high_blood_sugar",
    86: "women_hypertension",
    93: "women_mobile",
    95: "spousal_violence",
}

UNION_TERRITORIES = {
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra & Nagar Haveli and Daman & Diu",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "NCT of Delhi",
    "Puducherry",
}

VALUE_LINE = re.compile(
    r"(?P<urban>\*|\([0-9]+\.[0-9]+\)|[0-9]+\.[0-9]+)\s+"
    r"(?P<rural>\*|\([0-9]+\.[0-9]+\)|[0-9]+\.[0-9]+)\s+"
    r"(?P<total>\*|\([0-9]+\.[0-9]+\)|[0-9]+\.[0-9]+)\s+"
    r"(?P<nfhs5>\*|\([0-9]+\.[0-9]+\)|[0-9]+\.[0-9]+)\s*$"
)
HEADING = re.compile(r"^\s*(?P<geography>.+?)\s+-\s+Key Indicators\s*$")
ITEM = re.compile(r"^\s*(?P<number>[0-9]{1,3})\.\s+")


def extract_text(pdf_path: Path) -> str:
    result = subprocess.run(
        ["pdftotext", "-layout", str(pdf_path), "-"],
        check=True,
        capture_output=True,
        text=True,
    )
    return result.stdout


def parse_value(raw: str) -> dict[str, object]:
    if raw == "*":
        return {"value": None, "quality": "suppressed"}
    if raw.startswith("(") and raw.endswith(")"):
        return {"value": float(raw[1:-1]), "quality": "small_sample"}
    return {"value": float(raw), "quality": "standard"}


def parse_indicator_block(lines: list[str]) -> dict[str, object] | None:
    for line in lines:
        match = VALUE_LINE.search(line)
        if match:
            return {
                "urban": parse_value(match.group("urban")),
                "rural": parse_value(match.group("rural")),
                "total": parse_value(match.group("total")),
                "nfhs5": parse_value(match.group("nfhs5")),
            }
    return None


def split_geography_sections(text: str) -> dict[str, list[str]]:
    sections: dict[str, list[str]] = {}
    current_geography: str | None = None

    for line in text.splitlines():
        heading = HEADING.match(line)
        if heading:
            current_geography = heading.group("geography").strip()
            sections.setdefault(current_geography, [])
            continue
        if current_geography:
            sections[current_geography].append(line)

    return sections


def parse_geography(geography: str, lines: list[str]) -> dict[str, object]:
    found: dict[str, dict[str, object]] = {}
    current_number: int | None = None
    current_lines: list[str] = []

    def flush() -> None:
        nonlocal current_number, current_lines
        if current_number in INDICATORS and INDICATORS[current_number] not in found:
            parsed = parse_indicator_block(current_lines)
            if parsed:
                found[INDICATORS[current_number]] = parsed
        current_number = None
        current_lines = []

    for line in lines:
        item = ITEM.match(line)
        if item:
            flush()
            current_number = int(item.group("number"))
            current_lines = [line]
        elif current_number is not None:
            current_lines.append(line)
    flush()

    missing = sorted(set(INDICATORS.values()) - set(found))
    if missing:
        raise RuntimeError(f"{geography}: missing indicators: {', '.join(missing)}")

    return {
        "name": geography,
        "type": "national" if geography == "India" else ("ut" if geography in UNION_TERRITORIES else "state"),
        "indicators": found,
    }


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: extract_nfhs6_policy_data.py INPUT.pdf OUTPUT.json")

    pdf_path = Path(sys.argv[1]).expanduser().resolve()
    output_path = Path(sys.argv[2]).expanduser().resolve()
    sections = split_geography_sections(extract_text(pdf_path))
    geographies = [parse_geography(name, lines) for name, lines in sections.items()]

    expected = 36
    if len(geographies) != expected:
        raise RuntimeError(f"Expected {expected} geographies including India, found {len(geographies)}")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(
            {
                "source": {
                    "title": "National Family Health Survey (NFHS-6), 2023-24: India and State/UT Fact Sheets",
                    "publisher": "International Institute for Population Sciences (IIPS)",
                    "publication": "May 2026",
                    "status": "Provisional",
                    "availableGeographies": "India and every State/UT except Manipur",
                    "sourceIndicatorCount": 101,
                    "selectedIndicatorCount": len(INDICATORS),
                },
                "geographies": geographies,
            },
            indent=2,
            sort_keys=True,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(geographies)} geographies x {len(INDICATORS)} indicators to {output_path}")


if __name__ == "__main__":
    main()

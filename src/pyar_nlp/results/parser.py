from __future__ import annotations

import re
from typing import Any


def parse_chemistry_output(stdout: str) -> dict[str, Any]:
    summary: dict[str, Any] = {}

    energy_match = re.search(r"TOTAL ENERGY\s+(-?\d+\.\d+)\s+Eh", stdout)
    if energy_match:
        summary["total_energy_eh"] = float(energy_match.group(1))

    gap_match = re.search(r"HOMO-LUMO GAP\s+(\d+\.\d+)\s+eV", stdout)
    if gap_match:
        summary["homo_lumo_gap_ev"] = float(gap_match.group(1))

    conf_match = re.search(r"number of unique conformers\s*:\s*(\d+)", stdout, re.IGNORECASE)
    if conf_match:
        summary["unique_conformers"] = int(conf_match.group(1))

    return summary
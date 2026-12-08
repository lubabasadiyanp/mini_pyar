from __future__ import annotations

import json
import re
from dataclasses import dataclass
from importlib import resources
from typing import Any


@dataclass
class ParsedCommand:
    task: str
    binary: str
    molecule: str | None
    charge: int = 0
    uhf: int = 0
    solvent: str | None = None
    extra_args: list[str] | None = None
    confidence: float = 0.0
    raw_text: str = ""

    def to_argv(self, resolved_molecule: str) -> list[str]:
        argv = [self.binary, resolved_molecule]
        if self.extra_args:
            argv.extend(self.extra_args)
        if self.charge != 0:
            argv.extend(["--chrg", str(self.charge)])
        if self.uhf > 0:
            argv.extend(["--uhf", str(self.uhf)])
        if self.solvent:
            argv.extend(["--alpb", self.solvent])
        return argv


def _load_rules() -> dict[str, Any]:
    data_text = resources.files("pyar_nlp.understanding").joinpath("en.json").read_text(encoding="utf-8")
    return json.loads(data_text)


def parse_instruction(text: str, default_molecule: str | None = None) -> ParsedCommand:
    cleaned = text.strip()
    lower = cleaned.lower()
    rules = _load_rules()

    selected_task = "xtb_opt"
    selected_spec = rules["tasks"]["xtb_opt"]
    best_score = 0

    for task_name, spec in rules["tasks"].items():
        score = sum(1 for kw in spec["keywords"] if kw in lower)
        if score > best_score:
            best_score = score
            selected_task = task_name
            selected_spec = spec

    molecule: str | None = None
    xyz_match = re.search(r"([A-Za-z0-9_./\\-]+\.xyz)\b", cleaned)
    if xyz_match:
        molecule = xyz_match.group(1)
    else:
        for name, filename in rules.get("known_molecules", {}).items():
            if re.search(rf"\b{re.escape(name)}\b", lower):
                molecule = filename
                break
    if molecule is None:
        molecule = default_molecule

    charge = 0
    chrg_match = re.search(r"\b(?:charge|chrg)\s*([+-]?\d+)\b", lower)
    if chrg_match:
        charge = int(chrg_match.group(1))

    uhf = 0
    uhf_match = re.search(r"\b(?:uhf|unpaired)\s*(\d+)\b", lower)
    if uhf_match:
        uhf = int(uhf_match.group(1))

    solvent: str | None = None
    for sol in rules.get("solvents", []):
        if re.search(rf"\b(?:in|solvent)\s+{re.escape(sol)}\b", lower) or re.search(rf"\b{re.escape(sol)}\b", lower):
            if sol != "ethanol" or ("in ethanol" in lower or "solvent ethanol" in lower):
                solvent = sol
                break

    confidence = 0.92 if (best_score > 0 and molecule) else (0.70 if molecule else 0.45)

    return ParsedCommand(
        task=selected_task,
        binary=selected_spec["binary"],
        molecule=molecule,
        charge=charge,
        uhf=uhf,
        solvent=solvent,
        extra_args=list(selected_spec["default_args"]),
        confidence=confidence,
        raw_text=cleaned,
    )
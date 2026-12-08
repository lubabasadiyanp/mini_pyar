from __future__ import annotations

from typing import Any

ALLOWED_TASKS = {"xtb_opt", "xtb_sp", "crest_conformer", "pyar_aggregate"}
ALLOWED_KEYS = {"task", "molecule", "charge", "uhf", "solvent"}
FORBIDDEN_CHARS = {";", "|", "&", "`", "$", ">", "<", "\n", "\r"}


def validate_llm_payload(payload: dict[str, Any]) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValueError("LLM payload must be a JSON object.")

    unknown = set(payload.keys()) - ALLOWED_KEYS
    if unknown:
        raise ValueError(f"Unsupported keys in LLM payload: {sorted(unknown)}")

    task = payload.get("task")
    if task not in ALLOWED_TASKS:
        raise ValueError(f"Task '{task}' is not in allowed tasks.")

    molecule = payload.get("molecule")
    if not isinstance(molecule, str) or not molecule.strip():
        raise ValueError("Molecule must be a non-empty string.")
    if any(ch in molecule for ch in FORBIDDEN_CHARS):
        raise ValueError("Molecule contains forbidden shell characters.")

    charge = payload.get("charge", 0)
    if not isinstance(charge, int) or not (-10 <= charge <= 10):
        raise ValueError("Charge must be an integer between -10 and 10.")

    uhf = payload.get("uhf", 0)
    if not isinstance(uhf, int) or not (0 <= uhf <= 10):
        raise ValueError("UHF must be an integer between 0 and 10.")

    solvent = payload.get("solvent")
    if solvent is not None:
        if not isinstance(solvent, str) or any(ch in solvent for ch in FORBIDDEN_CHARS):
            raise ValueError("Invalid solvent value.")

    return {
        "task": task,
        "molecule": molecule.strip(),
        "charge": charge,
        "uhf": uhf,
        "solvent": solvent.strip().lower() if isinstance(solvent, str) else None,
    }
from __future__ import annotations

from pathlib import Path
from pyar_nlp.understanding.parser import ParsedCommand


def format_preview(parsed: ParsedCommand, argv: list[str], work_dir: Path) -> str:
    lines = [
        "--- Execution Plan ---",
        f"Task       : {parsed.task}",
        f"Molecule   : {parsed.molecule}",
        f"Confidence : {parsed.confidence:.0%}",
        f"Command    : {' '.join(argv)}",
        f"Work Dir   : {work_dir}",
        "----------------------",
    ]
    return "\n".join(lines)
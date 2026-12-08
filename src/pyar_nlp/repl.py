from __future__ import annotations

from pathlib import Path


def run_repl(handler_fn, workspace_root: Path) -> int:
    print("pyar-nlp interactive mode (type 'exit' or 'quit' to leave)")
    while True:
        try:
            line = input("pyar-nlp> ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            return 0
        if not line:
            continue
        if line.lower() in {"exit", "quit"}:
            return 0
        handler_fn(line, workspace_root)
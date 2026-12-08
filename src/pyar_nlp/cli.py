from __future__ import annotations

import argparse
from pathlib import Path

from pyar_nlp.confirm import ask_confirmation
from pyar_nlp.molecules.resolver import resolve_molecule_path
from pyar_nlp.preview import format_preview
from pyar_nlp.repl import run_repl
from pyar_nlp.results.parser import parse_chemistry_output
from pyar_nlp.runner.pyar_nlp_wsl_exec import execute_command
from pyar_nlp.runner.wsl import doctor_check
from pyar_nlp.session.store import SessionStore
from pyar_nlp.understanding.parser import parse_instruction


def handle_prompt(prompt: str, workspace_root: Path, dry_run: bool = False, yes: bool = False) -> int:
    store = SessionStore(workspace_root)
    state = store.load()
    parsed = parse_instruction(prompt, default_molecule=state.active_molecule)

    try:
        mol_path = resolve_molecule_path(parsed.molecule, workspace_root)
    except FileNotFoundError as exc:
        print(f"[Error] {exc}")
        return 2

    argv = parsed.to_argv(mol_path.name)
    job_id, run_dir = store.allocate_run_dir(mol_path.name, argv)
    print(format_preview(parsed, argv, run_dir))

    if not dry_run and not ask_confirmation(auto_yes=yes):
        print("Cancelled.")
        return 0

    result = execute_command(argv, work_dir=run_dir, workspace_root=workspace_root, dry_run=dry_run)
    print(f"[{job_id}] Executed: {' '.join(result.executed_argv)}")
    if result.stdout:
        print(result.stdout.strip())
    if result.stderr:
        print(result.stderr.strip())

    metrics = parse_chemistry_output(result.stdout)
    if metrics:
        print(f"Parsed metrics: {metrics}")
    return result.returncode


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="pyar-nlp", description="Natural-language chemistry runner")
    parser.add_argument("prompt", nargs="?", help="Natural-language chemistry instruction")
    parser.add_argument("--doctor", action="store_true", help="Check Python, WSL, and chemistry binaries")
    parser.add_argument("--dry-run", action="store_true", help="Validate and preview without running binaries")
    parser.add_argument("--yes", "-y", action="store_true", help="Skip interactive confirmation")
    args = parser.parse_args(argv)

    workspace_root = Path.cwd()

    if args.doctor:
        info = doctor_check()
        for key, val in info.items():
            print(f"{key}: {val}")
        return 0

    if args.prompt:
        return handle_prompt(args.prompt, workspace_root=workspace_root, dry_run=args.dry_run, yes=args.yes)

    return run_repl(lambda text, root: handle_prompt(text, root, dry_run=args.dry_run, yes=args.yes), workspace_root)


if __name__ == "__main__":
    raise SystemExit(main())
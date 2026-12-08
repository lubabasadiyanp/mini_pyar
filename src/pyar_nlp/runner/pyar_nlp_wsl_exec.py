from __future__ import annotations

import os
import subprocess
from dataclasses import dataclass
from pathlib import Path

from pyar_nlp.safety.validator import validate_argv
from .wsl import windows_to_wsl_path


@dataclass
class ExecutionResult:
    returncode: int
    stdout: str
    stderr: str
    executed_argv: list[str]
    dry_run: bool = False


def execute_command(
    argv: list[str],
    work_dir: Path,
    workspace_root: Path,
    dry_run: bool = False,
) -> ExecutionResult:
    safe_argv = validate_argv(argv, workspace_root=workspace_root)

    if os.name == "nt":
        translated = [safe_argv[0]] + [
            windows_to_wsl_path(arg) if (":\\" in arg or ":/" in arg) else arg
            for arg in safe_argv[1:]
        ]
        final_argv = ["wsl", "--cd", windows_to_wsl_path(work_dir), "--"] + translated
    else:
        final_argv = safe_argv

    if dry_run:
        return ExecutionResult(
            returncode=0,
            stdout="[DRY RUN] Command validated and ready for execution.",
            stderr="",
            executed_argv=final_argv,
            dry_run=True,
        )

    proc = subprocess.run(
        final_argv,
        cwd=str(work_dir),
        capture_output=True,
        text=True,
        shell=False,
    )
    return ExecutionResult(
        returncode=proc.returncode,
        stdout=proc.stdout,
        stderr=proc.stderr,
        executed_argv=final_argv,
        dry_run=False,
    )
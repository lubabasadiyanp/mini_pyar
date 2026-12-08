from __future__ import annotations

import os
import platform
import re
import shutil
import subprocess
from pathlib import Path


def windows_to_wsl_path(win_path: str | Path) -> str:
    raw = str(win_path)
    match = re.match(r"^([A-Za-z]):[\\/](.*)$", raw)
    if match:
        drive = match.group(1).lower()
        rest = match.group(2).replace("\\", "/")
        return f"/mnt/{drive}/{rest}"
    return raw.replace("\\", "/")


def doctor_check() -> dict[str, str]:
    report: dict[str, str] = {
        "python": platform.python_version(),
        "os": platform.system(),
    }
    if os.name == "nt":
        wsl_bin = shutil.which("wsl")
        report["wsl"] = wsl_bin if wsl_bin else "missing"
        if wsl_bin:
            try:
                res = subprocess.run(
                    ["wsl", "bash", "-lc", "which xtb crest pyar 2>/dev/null || true"],
                    capture_output=True,
                    text=True,
                    timeout=5,
                )
                found = [Path(line).name for line in res.stdout.splitlines() if line.strip()]
                report["wsl_chem_tools"] = ", ".join(found) if found else "none detected in PATH"
            except Exception as exc:
                report["wsl_chem_tools"] = f"check skipped ({exc})"
    else:
        found = [tool for tool in ("xtb", "crest", "pyar") if shutil.which(tool)]
        report["chem_tools"] = ", ".join(found) if found else "none detected in PATH"
    return report
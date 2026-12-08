from __future__ import annotations

import json
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


@dataclass
class SessionState:
    active_molecule: str | None = None
    job_counter: int = 0
    history: list[dict[str, Any]] = field(default_factory=list)


class SessionStore:
    def __init__(self, workspace_root: Path) -> None:
        self.workspace_root = workspace_root.resolve()
        self.state_dir = self.workspace_root / ".pyar_nlp"
        self.state_file = self.state_dir / "session.json"

    def load(self) -> SessionState:
        if not self.state_file.exists():
            return SessionState()
        data = json.loads(self.state_file.read_text(encoding="utf-8"))
        return SessionState(
            active_molecule=data.get("active_molecule"),
            job_counter=int(data.get("job_counter", 0)),
            history=list(data.get("history", [])),
        )

    def save(self, state: SessionState) -> None:
        self.state_dir.mkdir(parents=True, exist_ok=True)
        self.state_file.write_text(json.dumps(asdict(state), indent=2), encoding="utf-8")

    def allocate_run_dir(self, molecule: str, argv: list[str]) -> tuple[str, Path]:
        state = self.load()
        state.job_counter += 1
        job_id = f"j{state.job_counter}"
        run_dir = self.state_dir / "runs" / job_id
        run_dir.mkdir(parents=True, exist_ok=True)
        state.active_molecule = molecule
        state.history.append(
            {
                "job_id": job_id,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "molecule": molecule,
                "argv": argv,
            }
        )
        self.save(state)
        return job_id, run_dir
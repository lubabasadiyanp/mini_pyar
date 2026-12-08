from __future__ import annotations

import json
from importlib import resources
from pathlib import Path


class SafetyViolationError(RuntimeError):
    """Raised when a command violates binary allowlist or path containment rules."""


def _load_policy() -> dict[str, list[str]]:
    raw = resources.files("pyar_nlp.safety").joinpath("allowlist.json").read_text(encoding="utf-8")
    return json.loads(raw)


def validate_argv(argv: list[str], workspace_root: Path | None = None) -> list[str]:
    if not argv:
        raise SafetyViolationError("Empty command vector.")

    policy = _load_policy()
    binary_name = Path(argv[0]).name
    if binary_name not in policy["allowed_binaries"]:
        raise SafetyViolationError(f"Binary '{binary_name}' is not in the safety allowlist.")

    for token in argv:
        for blocked in policy["blocked_tokens"]:
            if blocked in token:
                raise SafetyViolationError(f"Blocked token '{blocked}' detected in argument '{token}'.")

    if workspace_root is not None:
        root_resolved = workspace_root.resolve()
        for token in argv[1:]:
            if token.endswith(".xyz"):
                candidate = (root_resolved / token).resolve()
                if root_resolved not in candidate.parents and candidate != root_resolved:
                    raise SafetyViolationError(f"Path '{token}' escapes workspace root.")

    return argv
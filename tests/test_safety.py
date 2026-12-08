from pathlib import Path
import pytest
from pyar_nlp.safety.validator import SafetyViolationError, validate_argv


def test_allowlist_permits_xtb(tmp_path: Path):
    mol = tmp_path / "ethanol.xyz"
    mol.write_text("3\n\nH 0 0 0\n")
    argv = validate_argv(["xtb", "ethanol.xyz", "--opt"], workspace_root=tmp_path)
    assert argv[0] == "xtb"


def test_blocks_unapproved_binary():
    with pytest.raises(SafetyViolationError):
        validate_argv(["rm", "-rf", "ethanol.xyz"])


def test_blocks_shell_chaining():
    with pytest.raises(SafetyViolationError):
        validate_argv(["xtb", "ethanol.xyz; whoami"])


def test_blocks_path_traversal(tmp_path: Path):
    with pytest.raises(SafetyViolationError):
        validate_argv(["xtb", "../../secret.xyz"], workspace_root=tmp_path)
from pathlib import Path
from pyar_nlp.cli import handle_prompt
from pyar_nlp.results.parser import parse_chemistry_output
from pyar_nlp.runner.wsl import windows_to_wsl_path


def test_windows_to_wsl_path():
    assert windows_to_wsl_path(r"C:\Users\HP\mini_pyar\ethanol.xyz") == "/mnt/c/Users/HP/mini_pyar/ethanol.xyz"


def test_dry_run_end_to_end(tmp_path: Path):
    (tmp_path / "ethanol.xyz").write_text("3\nethanol\nO 0 0 0\n")
    rc = handle_prompt("optimize ethanol.xyz with xtb", workspace_root=tmp_path, dry_run=True, yes=True)
    assert rc == 0
    assert (tmp_path / ".pyar_nlp" / "session.json").exists()


def test_parse_chemistry_output():
    sample = """
          | TOTAL ENERGY              -11.34567890 Eh   |
          | HOMO-LUMO GAP               8.4210 eV       |
          number of unique conformers : 14
    """
    parsed = parse_chemistry_output(sample)
    assert parsed["total_energy_eh"] == -11.3456789
    assert parsed["homo_lumo_gap_ev"] == 8.421
    assert parsed["unique_conformers"] == 14
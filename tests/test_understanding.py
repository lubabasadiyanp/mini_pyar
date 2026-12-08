from pyar_nlp.understanding.llm_guard import validate_llm_payload
from pyar_nlp.understanding.parser import parse_instruction
import pytest


def test_parse_xtb_optimization():
    cmd = parse_instruction("Optimize ethanol.xyz in water with charge 0")
    assert cmd.task == "xtb_opt"
    assert cmd.binary == "xtb"
    assert cmd.molecule == "ethanol.xyz"
    assert cmd.solvent == "water"
    assert cmd.to_argv("ethanol.xyz") == ["xtb", "ethanol.xyz", "--opt", "--alpb", "water"]


def test_parse_crest_conformer_search():
    cmd = parse_instruction("Run crest conformer sampling on tetrapeptide.xyz")
    assert cmd.task == "crest_conformer"
    assert cmd.binary == "crest"
    assert cmd.molecule == "tetrapeptide.xyz"


def test_llm_guard_rejects_injection():
    with pytest.raises(ValueError):
        validate_llm_payload({"task": "xtb_opt", "molecule": "ethanol.xyz; rm -rf /"})
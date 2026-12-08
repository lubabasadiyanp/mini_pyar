from __future__ import annotations

from pathlib import Path


def resolve_molecule_path(molecule_ref: str | None, workspace_root: Path) -> Path:
    if not molecule_ref:
        raise FileNotFoundError("No molecule specified. Provide an .xyz file or known molecule name.")

    root = workspace_root.resolve()
    direct = (root / molecule_ref).resolve()
    if direct.is_file():
        return direct

    staged = (root / ".pyar_nlp" / "molecules" / Path(molecule_ref).name).resolve()
    if staged.is_file():
        return staged

    raise FileNotFoundError(f"Molecule file not found in workspace: {molecule_ref}")
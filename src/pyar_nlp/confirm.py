from __future__ import annotations


def ask_confirmation(auto_yes: bool = False) -> bool:
    if auto_yes:
        return True
    answer = input("Proceed with execution? [y/N]: ").strip().lower()
    return answer in {"y", "yes"}
"""Foundation environment and packaging checks for OrthoOS Phase 1.2.3."""

from __future__ import annotations

import sys
import tomllib
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[2]
PYPROJECT_PATH = REPO_ROOT / "pyproject.toml"
PYTHON_VERSION_PATH = REPO_ROOT / ".python-version"

EXPECTED_RUNTIME_DEPENDENCIES = [
    "fastapi==0.165.2",
    "uvicorn==0.56.0",
    "pydantic==2.14.4",
    "pydantic-settings==2.16.4",
]

EXPECTED_DEV_DEPENDENCIES = [
    "ruff==0.17.6",
    "mypy==2.4.1",
    "pytest==9.2.0",
    "bandit==1.9.4",
    "pip-audit==2.10.1",
    "httpx2==2.18.1",
]


def _load_pyproject() -> dict[str, Any]:
    with PYPROJECT_PATH.open("rb") as fh:
        return tomllib.load(fh)


def test_python_belongs_to_approved_312_series() -> None:
    """Verify the active Python interpreter belongs to the approved 3.12 series."""
    assert sys.version_info[:2] == (3, 12)


def test_interpreter_runs_inside_isolated_virtual_environment() -> None:
    """Verify tests execute inside an isolated virtual environment."""
    assert sys.prefix != sys.base_prefix


def test_pyproject_parses_with_tomllib() -> None:
    """Verify pyproject.toml exists and parses cleanly with standard-library tomllib."""
    assert PYPROJECT_PATH.is_file()
    data = _load_pyproject()
    assert isinstance(data, dict)
    assert "project" in data


def test_project_name_is_orthoos() -> None:
    """Verify declared project name matches orthoos."""
    data = _load_pyproject()
    project = data["project"]
    assert project["name"] == "orthoos"


def test_declared_python_version_requirement() -> None:
    """Verify requires-python and .python-version match the Python 3.12 baseline."""
    data = _load_pyproject()
    project = data["project"]
    assert project["requires-python"] == ">=3.12,<3.13"
    assert PYTHON_VERSION_PATH.is_file()
    assert PYTHON_VERSION_PATH.read_text(encoding="utf-8").strip() == "3.12"


def test_approved_development_dependencies_declared() -> None:
    """Verify all six approved pinned development dependencies are declared."""
    data = _load_pyproject()
    dev_deps = data["dependency-groups"]["dev"]
    assert dev_deps == EXPECTED_DEV_DEPENDENCIES


def test_approved_runtime_dependencies_declared() -> None:
    """Verify the four approved pinned runtime dependencies are declared for Phase 1.2.3."""
    data = _load_pyproject()
    assert data["project"]["dependencies"] == EXPECTED_RUNTIME_DEPENDENCIES

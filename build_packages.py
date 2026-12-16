#!/usr/bin/env python3
"""Build installable ZIPs and the catalog from the plugin folders."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


def build():
    DIST.mkdir(exist_ok=True)
    entries = []
    for folder in sorted((ROOT / "plugins").glob("*.ulanziPlugin")):
        manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
        filename = f"{folder.name[:-len('.ulanziPlugin')]}-{manifest['Version']}.zip"
        package = DIST / filename
        files = sorted(file for file in folder.rglob("*") if file.is_file())
        with ZipFile(package, "w", compression=ZIP_DEFLATED) as archive:
            for file in files:
                relative = file.relative_to(folder.parent)
                if any(part.startswith(".") for part in relative.parts) or file.is_symlink():
                    continue
                info = ZipInfo(relative.as_posix(), (2020, 1, 1, 0, 0, 0))
                info.compress_type = ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                archive.writestr(info, file.read_bytes())
        entries.append({
            "name": manifest["Name"],
            "version": manifest["Version"],
            "uuid": manifest["UUID"],
            "folder": folder.name,
            "zip": f"dist/{filename}",
            "sha256": hashlib.sha256(package.read_bytes()).hexdigest(),
        })
    (ROOT / "ulanzi-plugins.json").write_text(
        json.dumps({"schemaVersion": 1, "plugins": entries}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    build()

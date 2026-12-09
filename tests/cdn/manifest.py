import json
import pathlib
import subprocess

data = json.loads(pathlib.Path("catalogo/manifest.json").read_text(encoding="utf-8"))
assert data["schemaVersion"] == 1
seen = set()
for resource in data["resources"]:
    path = resource["path"]
    assert path not in seen, path
    seen.add(path)
    assert not path.startswith("/") and ".." not in pathlib.PurePosixPath(path).parts
    assert resource["kind"] in {"image", "js", "css"}
    assert pathlib.PurePosixPath(path).suffix.lower() in {".png", ".gif", ".jpg", ".jpeg", ".svg", ".js", ".css"}
    subprocess.run(["git", "cat-file", "-e", "HEAD:" + path], check=True)
    size = int(subprocess.check_output(["git", "cat-file", "-s", "HEAD:" + path], text=True))
    assert size == resource["bytes"], path
print(f"{len(seen)} recursos verificados")

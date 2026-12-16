"""Developer-only media catalog. Never modifies the original game."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf8")
DATA = json.JSONDecoder().raw_decode(HTML.split("const DATA=", 1)[1])[0]
slots = {f"monster.{i}": m["name"] for i, m in enumerate(DATA["monsters"])}
slots.update({f"boss.{i}": f"ボス形態 {i}" for i in range(1, 9)})
slots.update({"bgm." + p.stem: "通常音源" for p in (ROOT / "audio").glob("*.mp3")})
slots.update({"bgm." + k: "場面別" for k in re.findall(r"'(\d\d_[a-z]+)'", HTML)})
effects = "click cancel confirm hit weak miss heal boss awakening discovery ascent win lose relicC relicR relicE relicL tone5 tone8 tone9 tone10".split()
slots.update({"sfx." + k: "効果音" for k in effects})
slots.update({f"sfx.element{i}": f"攻撃属性 {i}" for i in range(8)})


def inspect(key, file):
    if key not in slots:
        raise ValueError("未登録ID " + key)
    image = key.startswith(("monster.", "boss."))
    formats = {".png": "png", ".webp": "webp", ".jpg": "mjpeg"} if image else {".mp3": "mp3", ".wav": "pcm_s16le"}
    ext = file.suffix.lower()
    if ext not in formats or not file.is_file():
        raise ValueError("対応ファイル " + ", ".join(formats))
    info = subprocess.check_output([
        "ffprobe", "-v", "error", "-protocol_whitelist", "file",
        "-show_streams", "-show_format", "-of", "json", str(file)])
    meta = json.loads(info)
    streams = meta["streams"]
    if len(streams) != 1 or streams[0]["codec_name"] != formats[ext]:
        raise ValueError("形式と内容が不一致、または複数ストリーム")
    if image:
        if max(streams[0]["width"], streams[0]["height"]) > 4096:
            raise ValueError("画像は各辺4096px以内")
    elif not 0 < float(meta["format"]["duration"]) <= (10 if key.startswith("sfx.") else 900):
        raise ValueError("効果音は10秒、BGMは900秒以内")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-protocol_whitelist",
                    "file", "-i", str(file), "-f", "null", "-"], check=True)
    return hashlib.sha256(file.read_bytes()).hexdigest()


def build(records, output):
    if output.exists():
        raise ValueError("未使用の出力先を指定してください")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        dest = Path(tmp) / "game"
        paths = {}
        for key, record in records.items():
            file = Path(record["file"]).resolve()
            if inspect(key, file) != record["sha256"]:
                raise ValueError("登録後に変更されています " + key)
            paths[key] = "assets/custom/" + key + file.suffix.lower()
        for folder in ("assets", "audio"):
            shutil.copytree(ROOT / folder, dest / folder)
        shutil.copy2(ROOT / "relics.js", dest)
        (dest / "assets/custom").mkdir(exist_ok=True)
        for key, rel in paths.items():
            shutil.copyfile(records[key]["file"], dest / rel)
            if hashlib.sha256((dest / rel).read_bytes()).hexdigest() != records[key]["sha256"]:
                raise ValueError("コピー検証失敗")
        marker = "{/* developer-media */}"
        if HTML.count(marker) != 1:
            raise ValueError("本体の素材定義を確認してください")
        (dest / "index.html").write_text(HTML.replace(marker, json.dumps(paths)), encoding="utf8")
        dest.rename(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", type=Path, default=Path.home() / ".tomp-media.json")
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("list")
    add = sub.add_parser("set")
    add.add_argument("key", choices=slots)
    add.add_argument("file", type=Path)
    add.add_argument("--source", required=True, help="出典・利用条件")
    sub.add_parser("reset").add_argument("key", choices=slots)
    sub.add_parser("build").add_argument("output", type=Path)
    args = parser.parse_args()
    catalog = args.catalog.resolve()
    records = json.loads(catalog.read_text(encoding="utf8")) if catalog.exists() else {}
    if args.action == "list":
        for key, title in sorted(slots.items()):
            print(key, title, records.get(key, "標準"))
        return
    if args.action == "build":
        return build(records, args.output.resolve())
    if args.action == "set":
        file = args.file.resolve()
        if file == catalog or not args.source.strip():
            raise ValueError("素材パス・出典を確認してください")
        records[args.key] = dict(file=str(file), source=args.source, sha256=inspect(args.key, file))
    else:
        records.pop(args.key, None)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf8", delete=False, dir=catalog.parent) as tmp:
        json.dump(records, tmp, ensure_ascii=False, indent=2)
    Path(tmp.name).replace(catalog)


if __name__ == "__main__":
    main()

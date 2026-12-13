"""Import preview audio locally; never commit or push automatically."""
import argparse, pathlib, zipfile, re, hashlib
p=argparse.ArgumentParser()
p.add_argument("archive",type=pathlib.Path)
p.add_argument("--one",type=int)
a=p.parse_args()
root=pathlib.Path(__file__).resolve().parents[2]
with zipfile.ZipFile(a.archive) as z:
    entries=[n for n in z.namelist() if re.fullmatch(r"audio/\d{2}_[a-z]+\.mp3",n)]
    assert len(entries)==28 and len({n[6:8] for n in entries})==28
    assert z.testzip() is None
    for n in sorted(entries):
        if a.one is not None and int(n[6:8])!=a.one: continue
        data=z.read(n)
        target=root/n
        if target.exists():
            if target.read_bytes()!=data: raise RuntimeError("Conflict: "+n)
            print("Already present:",n)
            continue
        target.parent.mkdir(exist_ok=True)
        with target.open("xb") as f: f.write(data)
        print(n,hashlib.sha256(data).hexdigest())
print("Local import only; review rights and test before committing.")

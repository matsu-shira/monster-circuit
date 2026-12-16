"""Run with a display and ffplay. Test only a disposable catalog."""
from pathlib import Path
import tempfile, sys, tkinter as tk, os, subprocess
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from media_gui import Manager, media
os.environ["SDL_AUDIODRIVER"] = "dummy"
with tempfile.TemporaryDirectory() as tmp:
    root = tk.Tk()
    root.withdraw()
    ui = Manager(root,Path(tmp)/"test.json")
    root.update()
    assert ui.image.width()>0
    assert ui.execute("set","monster.0",media.ROOT/"assets/monster-002.webp","--source","test")
    assert ui.file.name=="monster-002.webp"
    assert ui.execute("reset","monster.0")
    assert ui.file.name=="monster-001.webp"
    ui.query.set("bgm.battle")
    root.update()
    ui.play()
    assert ui.player.wait(timeout=30)==0
    sound = Path(tmp)/"test.wav"
    subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=330:duration=0.3",sound],check=True)
    ui.query.set("sfx.click")
    assert ui.execute("set","sfx.click",sound,"--source","test")
    ui.play()
    assert ui.player.wait(timeout=5)==0
    assert ui.execute("build",str(Path(tmp)/"preview"))
    assert ui.execute("reset","sfx.click")
    ui.close()
    print("GUI preview, playback, swap, build, reset OK")

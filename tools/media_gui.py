"""Local desktop front end for media.py. No server or game-side editor."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tkinter as tk
from tkinter import filedialog, messagebox, simpledialog, ttk
import media


class Manager:
    def __init__(self, root, catalog):
        self.root, self.catalog, self.player = root, catalog, None
        root.title("TOWER OF MONSTER PACTS  ｜  開発用素材管理")
        root.geometry("960x620")
        root.minsize(800, 540)
        root.protocol("WM_DELETE_WINDOW", self.close)
        root.rowconfigure(1, weight=1)
        root.columnconfigure(0, weight=1)
        ttk.Label(root, text="素材一覧   ／   ID・名前で検索").grid(sticky="w", padx=16, pady=10)
        left = ttk.Frame(root, padding=(16, 0, 0, 16))
        left.grid(row=1, column=0, sticky="nsew")
        self.query = tk.StringVar()
        ttk.Entry(left, textvariable=self.query).pack(fill="x", pady=(0, 8))
        self.tree = ttk.Treeview(left, columns=("id","name","state"), show="headings", selectmode="browse")
        for col, name, size in zip(self.tree["columns"],["ID","対象","状態"],[150,144,76]):
            self.tree.heading(col, text=name)
            self.tree.column(col, width=size)
        scroll = ttk.Scrollbar(left, command=self.tree.yview)
        self.tree.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        self.tree.pack(fill="both", expand=True)
        self.tree.bind("<<TreeviewSelect>>", self.preview)
        right = ttk.Frame(root, padding=16)
        right.grid(row=0,column=1,rowspan=2,sticky="nsew")
        self.title = ttk.Label(right, font=("TkDefaultFont",14,"bold"))
        self.title.pack(anchor="w", pady=8)
        self.canvas = tk.Canvas(right,width=370,height=254,bg="#122039",highlightthickness=0)
        self.canvas.pack(fill="x")
        self.info = ttk.Label(right, wraplength=370)
        self.info.pack(anchor="w", pady=8)
        actions = ttk.Frame(right)
        actions.pack(fill="x",side="bottom")
        for i,(label,cmd) in enumerate([("▶ 試聴",self.play),("■ 停止",self.stop),
                                       ("個別に差し替え",self.choose),("標準に戻す",self.reset),
                                       ("確認用ゲームを書き出す",self.build)]):
            actions.columnconfigure(i%2, weight=1)
            ttk.Button(actions,text=label,command=cmd).grid(row=i//2,column=i%2,
                       columnspan=2 if i==4 else 1,sticky="ew",pady=4,padx=3,ipady=5)
        self.query.trace_add("write",lambda *_:self.refresh())
        self.refresh()

    def refresh(self):
        key = self.selected()
        self.records = json.loads(self.catalog.read_text(encoding="utf8")) if self.catalog.exists() else {}
        self.tree.delete(*self.tree.get_children())
        for k,name in media.slots.items():
            if self.query.get().lower() in (k+" "+name).lower():
                self.tree.insert("", "end", iid=k, values=(k,name,"変更済" if k in self.records else "標準"))
        rows = self.tree.get_children()
        if rows:
            item = key if key in rows else rows[0]
            self.tree.selection_set(item)
            self.tree.see(item)
        self.preview()

    def selected(self):
        return next(iter(self.tree.selection()),None)

    def preview(self, *_):
        self.stop()
        self.canvas.delete("all")
        self.file = None
        key = self.selected()
        self.title.configure(text=key or "該当なし")
        self.info.configure(text="")
        if not key:
            return
        group, ident = key.split(".")
        rec = self.records.get(key)
        if rec:
            self.file = Path(rec["file"])
        elif group=="monster":
            self.file = media.ROOT/"assets"/f"monster-{int(ident)+1:03}.webp"
        elif group=="boss":
            self.file = media.ROOT/"assets"/f"boss-{int(ident):02}.webp"
        elif group=="bgm":
            self.file = media.ROOT/"audio"/(ident+".mp3")
        label = "標準" if not rec else rec["source"]+"  ｜  SHA256 "+rec["sha256"][:12]
        self.info.configure(text=f"{label}\n{self.file or 'ゲーム内合成音'}")
        if self.file and self.file.is_file() and group in ("monster","boss"):
            try:
                data = subprocess.check_output(["ffmpeg","-v","error","-i",str(self.file),"-frames:v","1",
                    "-vf","scale=360:244:force_original_aspect_ratio=decrease","-f","image2pipe","-vcodec","png","-"])
                self.image = tk.PhotoImage(data=data,format="png")
                self.canvas.create_image(185,127,image=self.image)
                return
            except (OSError,subprocess.SubprocessError,tk.TclError):
                text = "画像を開けません"
        else:
            text = "ゲーム内合成音" if not self.file else ("▶  試聴できます" if self.file.is_file() else "ファイル未配置")
        self.canvas.create_text(185,127,text=text,fill="white")

    def stop(self):
        if self.player and self.player.poll() is None:
            self.player.terminate()
            self.player.wait()
        self.player = None

    def play(self):
        self.stop()
        if not self.file or not self.file.is_file() or not self.selected().startswith(("bgm.","sfx.")):
            return
        try:
            self.player = subprocess.Popen(["ffplay","-v","error","-nodisp","-autoexit",str(self.file)])
        except OSError as exc:
            messagebox.showerror("試聴エラー",str(exc))

    def execute(self,*args):
        try:
            subprocess.run([sys.executable,str(media.ROOT/"tools/media.py"),"--catalog",str(self.catalog),*args],
                           check=True,capture_output=True)
        except subprocess.CalledProcessError as exc:
            messagebox.showerror("処理失敗",exc.stderr.decode(errors="replace")[-450:])
            return False
        self.refresh()
        return True

    def choose(self):
        key = self.selected()
        if not key:
            return
        mask = "*.png *.jpg *.webp" if key.startswith(("monster.","boss.")) else "*.wav *.mp3"
        file = filedialog.askopenfilename(filetypes=[("素材",mask)])
        if file:
            source = simpledialog.askstring("登録","出典・利用条件")
            if source and source.strip():
                self.execute("set",key,file,"--source",source)

    def reset(self):
        key = self.selected()
        if key in self.records and messagebox.askyesno("登録解除",key+" を標準に戻しますか？"):
            self.execute("reset",key)

    def build(self):
        dest = filedialog.asksaveasfilename(title="新しい出力フォルダの名前",initialfile="tomp-preview")
        if dest and self.execute("build",dest):
            messagebox.showinfo("生成完了",dest)

    def close(self):
        self.stop()
        self.root.destroy()


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--catalog",type=Path,default=Path.home()/".tomp-media.json")
    root = tk.Tk()
    Manager(root,parser.parse_args().catalog)
    root.mainloop()

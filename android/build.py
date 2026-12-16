"""Build two offline debug APKs from the same web game. No store credentials."""
from pathlib import Path
from subprocess import run
import argparse, json, os, shutil, tempfile, zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
VERSION = json.loads((ROOT/'package.json').read_text())['version']
major, minor, patch = map(int, VERSION.split('.'))
CODE = major * 10000 + minor * 100 + patch


def trial(html):
    # Change only the victory boundary, never the floor 50 combat predicates.
    edits = {
        "mode=f===50?'clear'": "mode=f===14?'clear'",
        "if(f<50&&(f%3": "if(f<14&&(f%3",
        "if(mode==='clear')showStory('ending')": "",
        "if(f>50){mode='clear'": "if(f>14){f=14;mode='clear'",
        "q.f>50": "q.f>14",
        "if(f===50)records.clears++": "",
        "50 FLOORS": "TRIAL · 14 FLOORS", "50戦の頂点を目指せ": "無料体験版 · 14戦に挑戦",
        "全50階層。まだ誰も知らない頂へ。": "体験版では第14戦まで遊べます。",
        "50階 完全制覇": "無料体験版クリア", "TOWER COMPLETE": "TRIAL COMPLETE",
        "/ 50": "/ 14", "repeat(50,": "repeat(14,", "length:50": "length:14",
        'aria-valuemax="50"': 'aria-valuemax="14"',
        "mode==='clear'?50": "mode==='clear'?14",
        "Math.max(0,f-1))*2}%": "Math.max(0,f-1))*100/14}%",
        "monster-circuit-": "tomp-trial-",
    }
    for key, value in edits.items():
        if key not in html:
            raise ValueError("Missing edition marker: " + key)
        html = html.replace(key, value)
    start = html.index('${mode==="clear"?\'<details')
    end = html.index('</section>', start)
    return html[:start] + (HERE/'trial.html').read_text(encoding='utf8') + html[end:]


def command(*args):
    run([str(x) for x in args], check=True)


def build(args):
    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    html = (args.game/'index.html').read_text(encoding='utf8')
    if 'BETA v'+VERSION not in html:
        raise ValueError('Version mismatch')
    for edition in ['trial', 'full']:
        web = out/edition
        if web.exists():
            raise FileExistsError(web)
        web.mkdir()
        for name in ['assets','audio']:
            shutil.copytree(args.game/name, web/name)
        shutil.copy2(args.game/'relics.js',web)
        page = trial(html) if edition=='trial' else html
        (web/'index.html').write_text(page, encoding='utf8')
    if args.web_only:
        return
    tools = Path(os.environ['BUILD_TOOLS'])
    api = Path(os.environ['ANDROID_JAR'])
    key = Path(os.environ.get('DEBUG_KEY', Path.home()/'.tomp-debug.jks'))
    if not key.exists():
        command('keytool','-genkeypair','-keystore',key,'-alias','debug','-keyalg','RSA',
                '-storepass','android','-keypass','android','-validity','3650','-dname','CN=TOMP Debug')
    with tempfile.TemporaryDirectory() as tmp:
        d = Path(tmp)
        compiler = ['java','-jar',os.environ['ECJ']] if 'ECJ' in os.environ else ['javac']
        command(*compiler,'-source','8','-target','8','-bootclasspath',api,'-d',d,HERE/'Game.java')
        command(tools/'d8','--min-api','26','--lib',api,'--output',d,*d.rglob('*.class'))
        for edition in ['trial','full']:
            manifest = (HERE/'AndroidManifest.xml').read_text().replace('EDITION',edition).replace(
                'LABEL',edition.upper()+' TEST').replace('VERSIONNAME',VERSION).replace('VERSIONCODE',str(CODE))
            (d/'AndroidManifest.xml').write_text(manifest)
            base = d/(edition+'.zip')
            command(tools/'aapt2','link','-I',api,'--manifest',d/'AndroidManifest.xml','-A',out/edition,'-o',base)
            with zipfile.ZipFile(base,'a') as z:
                z.write(d/'classes.dex','classes.dex')
            command(tools/'zipalign','-f','4',base,d/'aligned.apk')
            apk = out/f'TOMP-{VERSION}-{edition}-test.apk'
            command(tools/'apksigner','sign','--ks',key,'--ks-pass','pass:android','--out',apk,d/'aligned.apk')
            command(tools/'apksigner','verify','--verbose',apk)
            with zipfile.ZipFile(apk) as z:
                assert z.read('assets/index.html') == (out/edition/'index.html').read_bytes()
                assert (b'test-ad' in z.read('assets/index.html')) == (edition=='trial')
                assert all('assets/'+p.relative_to(out/edition).as_posix() in z.namelist()
                           for p in (out/edition).rglob('*') if p.is_file())


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('out',type=Path)
    parser.add_argument('--game',type=Path,default=ROOT)
    parser.add_argument('--web-only',action='store_true')
    build(parser.parse_args())

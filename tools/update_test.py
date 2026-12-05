"""Check the Update now button: with a newer version on the server it loads that version and keeps the child's stickers;
with no internet it changes nothing and the saved copy still opens.    py -3 tools/update_test.py"""
import functools, http.server, shutil, sys, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
with tempfile.TemporaryDirectory() as tmp:
    site = Path(tmp) / "app"; shutil.copytree(Path(__file__).resolve().parent.parent / "app", site, ignore=shutil.ignore_patterns("voice"))   # the big voice files are not needed here
    sw = (site / "sw.js").read_text(encoding="utf-8"); files = sw[sw.index("FILES = ["):sw.index("];") + 1]
    (site / "sw.js").write_text(sw.replace(files, 'FILES = ["./", "index.html", "manifest.webmanifest"]'), encoding="utf-8")   # a short list: quick to save
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(site))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_port}/index.html"; bad = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); ctx = b.new_context(); pg = ctx.new_page()
        saved = lambda: pg.evaluate("caches.keys()")
        pg.goto(url); pg.wait_for_function("navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true)"); pg.wait_for_timeout(1500)
        pg.evaluate("localStorage.setItem('pals-stickers', JSON.stringify({ owl: { spell: 1 } }))"); old = saved()
        # a newer version appears on the server
        page = (site / "index.html").read_text(encoding="utf-8"); (site / "index.html").write_text(page.replace("<body", "<body data-new='yes'", 1), encoding="utf-8")
        (site / "sw.js").write_text((site / "sw.js").read_text(encoding="utf-8").replace('const VERSION = "pals-', 'const VERSION = "pals-new-'), encoding="utf-8")
        ctx.set_offline(True); pg.evaluate("document.getElementById('update').click()"); pg.wait_for_timeout(1500)
        if "No internet" not in pg.inner_text("#update") or saved() != old: bad.append("offline: the button should change nothing, got " + pg.inner_text("#update") + str(saved()))
        pg.reload(); pg.wait_for_timeout(1000)
        if not pg.evaluate("!!document.getElementById('play')"): bad.append("offline: the saved copy did not open")
        ctx.set_offline(False)
        with pg.expect_navigation(timeout=60000): pg.evaluate("document.getElementById('update').click()")
        pg.wait_for_function("navigator.serviceWorker.ready.then(() => caches.keys()).then(k => k.length === 1)", timeout=60000); pg.wait_for_timeout(1000)
        got = [pg.evaluate("document.body.dataset.new"), pg.inner_text("#update"), pg.evaluate("localStorage.getItem('pals-stickers')"), saved()]
        if got[0] != "yes" or "Up to date" not in got[1] or "spell" not in (got[2] or "") or got[3] != [old[0].replace("pals-", "pals-new-")]: bad.append("online: " + str(got))
        print("before:", old, "| after:", got); b.close()
    srv.shutdown()
print("Update now:", "FAILED " + "; ".join(bad) if bad else "works online, harmless offline, stickers kept"); sys.exit(1 if bad else 0)

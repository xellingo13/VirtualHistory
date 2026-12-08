#!/usr/bin/env python3
"""Tarix VR serveri: python3 server.py   (port: python3 server.py 8000)
Oddiy `http.server` o'rniga: rangli tushunarli yozuvlar, dasturdagi harakatlar va video uchun Range qo'llab-quvvatlash."""
import http.server, os, re, sys, time

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
G, Y, R, C, M, B, D, X = '\033[32m', '\033[33m', '\033[31m', '\033[36m', '\033[35m', '\033[1m', '\033[2m', '\033[0m'
ts = lambda: time.strftime('%H:%M:%S')
def mb(n): return f'{n / 1048576:.1f} MB' if n >= 1048576 else f'{n / 1024:.0f} KB'

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.glb': 'model/gltf-binary', '.mjs': 'text/javascript', '.mp4': 'video/mp4',
                      '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.webm': 'video/webm', '.mov': 'video/quicktime'}

    def log_message(self, *a): pass

    def log_request(self, code='-', size='-'):
        if self.path.startswith('/log'):
            return
        code = int(code) if str(code).isdigit() else 0
        col = G if code < 300 else (Y if code < 400 else R)
        path = self.path.split('?')[0]
        info = ''
        fp = self.translate_path(path)
        if code in (200, 206) and os.path.isfile(fp):
            info = f' {D}{mb(os.path.getsize(fp))}{X}'
        note = ''
        if code == 404 and path.startswith('/audio/'):
            if self.server.audio_404_shown:
                return
            self.server.audio_404_shown = True
            print(f'{D}[{ts()}]{X} {Y}–{X} audio fayllar hali yo\'q (audio/01.m4a ... 08.m4a). Bu normal: dastur ovozsiz ishlaydi.', flush=True)
            return
        if code == 404 and path.startswith('/video/'):
            note = f' {D}(video hali yo\'q, bu normal){X}'
        print(f'{D}[{ts()}]{X} {col}{self.command:<4} {code}{X} {path}{info}{note}', flush=True)

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        msg = self.rfile.read(min(n, 2000)).decode('utf-8', 'ignore')
        print(f'{D}[{ts()}]{X} {C}●{X} {B}{msg}{X}', flush=True)
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        rng = self.headers.get('Range')
        fp = self.translate_path(self.path.split('?')[0])
        m = re.match(r'bytes=(\d*)-(\d*)$', (rng or '').strip())
        if m and (m.group(1) or m.group(2)) and os.path.isfile(fp):
            size = os.path.getsize(fp)
            a, b = m.groups()
            if a == '':
                start, end = max(0, size - int(b)), size - 1
            else:
                start, end = int(a), (int(b) if b else size - 1)
            end = min(end, size - 1)
            if start >= size or start > end:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return
            self.send_response(206)
            self.send_header('Content-Type', self.guess_type(fp))
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            self.send_header('Content-Length', str(end - start + 1))
            self.end_headers()
            try:
                with open(fp, 'rb') as f:
                    f.seek(start)
                    left = end - start + 1
                    while left > 0:
                        chunk = f.read(min(1 << 20, left))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        left -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass
            return
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass

class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True
    audio_404_shown = False

def banner():
    print(f'\n{B}{C}  TARIX VR — Registon{X}  {D}(prototip){X}')
    print(f'  Papka: {ROOT}')
    for name in ('index.html', 'model.glb'):
        p = os.path.join(ROOT, name)
        print(f'  {G if os.path.isfile(p) else R}{"✔" if os.path.isfile(p) else "✘"}{X} {name}' + (f' {D}{mb(os.path.getsize(p))}{X}' if os.path.isfile(p) else f' {R}topilmadi{X}'))
    v = os.path.isfile(os.path.join(ROOT, 'video', 'registon.mp4'))
    a = len([f for f in os.listdir(os.path.join(ROOT, 'audio'))]) if os.path.isdir(os.path.join(ROOT, 'audio')) else 0
    print(f'  {G if v else Y}{"✔" if v else "–"}{X} video/registon.mp4' + ('' if v else f' {D}(hali yo\'q){X}'))
    print(f'  {G if a else Y}{"✔" if a else "–"}{X} audio fayllar: {a}' + ('' if a else f' {D}(hali yo\'q){X}'))
    print(f'\n  {B}Oching:{X}  http://localhost:{PORT}      {D}(trailer yozish: /?trailer, video yozish: /?video){X}')
    print(f'  {D}To\'xtatish: Ctrl+C{X}\n', flush=True)

if __name__ == '__main__':
    try:
        srv = Server(('127.0.0.1', PORT), Handler)
    except OSError as e:
        sys.exit(f'{R}Port {PORT} band: eski server hali ishlayapti. Uning oynasida Ctrl+C bosing.{X}\n({e})')
    banner()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print(f'\n{Y}Server to\'xtatildi.{X}')

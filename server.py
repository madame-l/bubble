import http.server as http, subprocess, os, webbrowser, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class Handler(http.BaseHTTPRequestHandler):
    def send(self, data, typ):
        self.send_response(200)
        self.send_header('Content-Type', typ)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; media-src blob: 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host') != addr: return self.send_error(403)
        files={'/pdf.min.mjs':('pdf.min.mjs','text/javascript'),'/pdf.worker.min.mjs':('pdf.worker.min.mjs','text/javascript'),'/classic.html':('classic.html','text/html'),'/classic.js':('classic.js','text/javascript'),'/inter.woff2':('inter.woff2','font/woff2'),'/':('index.html','text/html'),'/style.css':('style.css','text/css'),'/app.js':('app.js','text/javascript'),'/scan.js':('scan.js','text/javascript')}
        if self.path not in files: return self.send_error(404)
        file,typ=files[self.path]
        with open(file,'rb') as f: self.send(f.read(),typ+'; charset=utf-8')
    def do_POST(self):
        if self.headers.get('Origin') != url or self.headers.get('Host') != addr: return self.send_error(403)
        key=self.path[1:]
        if key not in ('count','name') and not key.isdecimal(): return self.send_error(404)
        n=int(self.headers.get('Content-Length',0))
        if not 0<n<=80000000:return self.send_error(413)
        try:
            out=subprocess.run([os.path.expanduser('~/Library/Caches/BubbleGrader/reader') if len(sys.argv)==1 else sys.argv[1],key],input=self.rfile.read(n),capture_output=True,check=True,timeout=45)
            self.send(out.stdout,'image/png' if key.isdecimal() else 'text/plain')
        except Exception: self.send_error(422)
addr='127.0.0.1:8742'
url='http://'+addr
server=http.ThreadingHTTPServer(('127.0.0.1',8742),Handler)
print('Bubble is running at '+url+' — keep this window open.',flush=True)
if len(sys.argv)==1: webbrowser.open(url)
server.serve_forever()

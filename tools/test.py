import http.server,threading,functools,os,subprocess
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory='release')) as s:
 threading.Thread(target=s.serve_forever,daemon=True).start()
 os.environ['GALLERY_URL']='http://127.0.0.1:%d/models/'%s.server_port
 subprocess.run(['node','test.cjs'],check=True)
 s.shutdown()

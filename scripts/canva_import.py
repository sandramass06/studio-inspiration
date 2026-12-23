import os, urllib.request, urllib.parse, hashlib, pathlib, tempfile
from PIL import Image
def fetch(url, dest):
    p=urllib.parse.urlsplit(url)
    if p.scheme!="https" or p.hostname!="export-download.canva.com" or p.username or p.password or p.port not in (None,443):
        raise ValueError("Invalid export host")
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    with urllib.request.build_opener(NoRedirect()).open(url,timeout=20) as r:
        data=r.read(15*1024*1024+1)
    if len(data)>15*1024*1024: raise ValueError("File too large")
    dest.write_bytes(data)
def validate(src,out):
    Image.MAX_IMAGE_PIXELS=16000000
    with Image.open(src) as im:
        if im.format not in ("PNG","JPEG","WEBP") or getattr(im,"n_frames",1)!=1: raise ValueError("Unsupported image")
        if min(im.size)<512 or max(im.size)>4096: raise ValueError("Invalid dimensions")
        im.load()
        im.convert("RGB").save(out,"WEBP",quality=92)
    print("Validated image SHA256:",hashlib.sha256(out.read_bytes()).hexdigest())
if __name__=="__main__":
    with tempfile.TemporaryDirectory() as d:
        src=pathlib.Path(d)/"source"
        out=pathlib.Path("canva-staging.webp")
        if os.environ.get("SELF_TEST")=="1":
            Image.new("RGB",(512,512),"gray").save(src,"PNG")
        else:
            try: fetch(os.environ["CANVA_EXPORT_URL"],src)
            except Exception: raise SystemExit("Export retrieval failed; check temporary URL and expiry") from None
        validate(src,out)

"""Stack look sheets into one picture: py -3 tools/stack.py out.png a.png b.png ..."""
import sys
from PIL import Image
ims = [Image.open(p) for p in sys.argv[2:]]; w = max(i.width for i in ims)
s = Image.new("RGB", (w, sum(i.height for i in ims)), "white"); y = 0
for i in ims: s.paste(i, (0, y)); y += i.height
s.save(sys.argv[1])

# Maakt van de aangeleverde dreigbrief (1152x864) twee plaatjes: de brief zelf en hetzelfde papier zonder letters, voor de andere brieven.
# Gebruik: python3 scripts/brief.py <plaatje>
import sys
import cv2, numpy as np
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB'); D = 'src/images/brief/'; im.resize((864, 648), Image.LANCZOS).save(D + 'perenboom.webp', quality=88)
m = Image.new('L', im.size); d = ImageDraw.Draw(m)
for box in [(132, 190, 225, 290), (234, 196, 406, 288), (414, 200, 552, 286), (562, 200, 648, 286), (660, 196, 846, 280), (858, 192, 944, 276), (128, 298, 472, 388), (482, 304, 604, 384), (612, 296, 762, 384), (772, 294, 1002, 378), (128, 402, 312, 480), (326, 402, 406, 478), (416, 396, 778, 484), (782, 396, 944, 476), (114, 494, 506, 578), (516, 492, 724, 570), (738, 492, 884, 568), (890, 488, 962, 564), (970, 488, 1046, 562), (114, 588, 332, 670)]: d.rectangle(box, fill=255)
a = np.array(im); o = cv2.inpaint(a, np.array(m), 5, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(o, (0, 0), 7); k = np.array(m) > 0
o[k] = (np.round(s[k] / 6) * 6).clip(0, 255).astype('uint8')
Image.fromarray(o).resize((864, 648), Image.LANCZOS).save(D + 'leeg.webp', quality=84)

"""Series 2 cast: Captain Redbeard's crew (in-scene and close-up outfits are the same dicts)."""
from overhead import hx, SKINS, HAIRS

REDBEARD = dict(skin=SKINS[0], hair=hx('#c1440e'), hstyle='short', hat='tricorn', hatc=hx('#17171c'), tufts=True, bigbeard=True,
                shirt=hx('#c1121f'), coat=True, buttons=True, belt=True, pants=hx('#2b2d42'), big=True, brows=True, shifty=True)
MARGE = dict(skin=SKINS[2], hair=hx('#7f4f24'), hstyle='pony', hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'),
             patch=True, hoop=True, ptail=True, stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), pants=hx('#343a40'), lips=True)
BARNEY = dict(skin=SKINS[1], hair=hx('#e9c46a'), hstyle='short', hat='captain', hatc=hx('#16161c'), kid=True,
              stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), kerchief=hx('#ffd60a'), pants=hx('#5c4a3a'),
              freckles=True, slip=0.45)
PIP = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))

"""Numbered full-size JPEGs in images/ from the finished renders in fin/. Run: python3 deliver.py [view ...]"""
import sys,os
from PIL import Image
N={'entry':'01-entryway','entry2':'01b-entryway-back-to-the-front-door','kitchen':'02-kitchen-from-family-room','kitchen2':'02b-kitchen-toward-the-garden-window','family':'03-family-room-toward-kitchen','family2':'03b-family-room-media-wall','living':'04-formal-living-room','living2':'04b-living-room-toward-the-entry','dining':'05-dining-area','dining2':'05b-dining-area-toward-the-kitchen','bedroom':'06-primary-bedroom','bedroom2':'06b-bedroom-fireplace-and-sitting-area','bath':'07-primary-bathroom','bath2':'07b-bathtub-and-garden','closet':'08-walk-in-closet','closet2':'08b-closet-hanging-wall','office':'09-home-office','office2':'09b-office-toward-the-entry','doll':'10-dollhouse','dollrear':'10b-dollhouse-from-the-garden'}
os.makedirs('images',exist_ok=True)
for v in sys.argv[1:] or N: Image.open('fin/%s.png'%v).convert('RGB').save('images/%s.jpg'%N[v],quality=93,subsampling=0,optimize=True)

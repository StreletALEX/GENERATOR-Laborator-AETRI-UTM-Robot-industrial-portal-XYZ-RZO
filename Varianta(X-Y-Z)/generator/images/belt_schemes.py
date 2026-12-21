"""Original diagrams for the belt/screw/screw configuration."""
import json,math,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
v=json.load(sys.stdin)
p=v['inp']
dest=Path(sys.argv[1])
def fmt(x,d=3):
 return f'{x:.{d}f}'.rstrip('0').rstrip('.').replace('.',',')
ink='#19354c'
blue='#e5effb'
mint='#d9f2eb'
warm='#fff0d8'
red='#8e3327'
def start(h):
 global im,d
 im=Image.new('RGB',(2000,h),'white')
 d=ImageDraw.Draw(im)
def font(size,bold):
 return ImageFont.truetype('arialbd.ttf' if bold else 'arial.ttf',size)
def text(x,y,s,w,size=38,bold=False,color=ink):
 while max(d.textlength(t,font=font(size,bold)) for t in s.split('\n'))>w:size-=1
 d.multiline_text((x,y),s,font=font(size,bold),fill=color,anchor='mm',align='center',spacing=9)
def box(x,y,w,h,s,c=blue,size=38):
 d.rounded_rectangle((x,y,x+w,y+h),radius=14,fill=c,outline=ink,width=4)
 text(x+w/2,y+h/2,s,w-22,size,True)
def arrow(*pts,c=ink):
 d.line(pts,fill=c,width=5)
 (x,y),(u,z)=pts[-2:]
 a=math.atan2(z-y,u-x)
 d.polygon([(u,z)]+[(u-22*math.cos(a+b),z-22*math.sin(a+b)) for b in (-.45,.45)],fill=c)
def save(key):
 im.save(dest/(key+'.png'))
start(690)
mixed=bool(v.get('mixedStudy'))
b=v.get('mixedStudy') or v['beltStudy']
axis='Y' if mixed else 'X'
belt=v['ax'+axis]
linear=not mixed or b['linear']
for i,s in enumerate(['PLC\ntraiectorie','Poziție\nregulator','Viteză\nregulator','Curent\n+ PWM','MSMP\n+ transmisie','Cărucior\n'+axis]):
 x=10+i*337
 box(x,35,292,144,s,mint if i>3 else blue,40)
 if i:arrow((x-45,107),(x,107))
arrow((1130,179),(1130,245),(1235,245),(1235,179))
text(1366,246,'Curent',200,35)
arrow((1504,179),(1504,352),(830,352),(830,179))
text(1170,316,'Viteză din encoderul motorului',600,36)
arrow((1841,179),(1841,484),(493,484),(493,179))
text(1090,440,'Poziție măsurată direct prin rigla liniară '+axis if linear else 'Poziție estimată din encoderul motorului '+axis,1090,39,True)
text(1000,555,axis+'   •   '+belt['belt_ales']+'    /    frecvență proprie minimă '+fmt(b['fe'],2)+' Hz    /    '+('bandă propusă '+fmt(b['low'],2)+'–'+fmt(b['high'],2)+' Hz' if belt['beltStatus']['valid'] else 'redimensionare necesară'),1950,39,True)
text(1000,634,('X' if mixed else 'Y')+' și Z   •   Encoderul motorului furnizează atât reacția de viteză, cât și poziția.',1950,38)
save('reglare')
start(1020)
labels=['S0   Repaus\nSTART și piesă\nîn A','S1   Coborâre\nZ în A\npoziție atinsă','S2   Prindere\nvacuum OK\n'+fmt(p['tp'])+' s','S3   Ridicare\nZ sus\ncu piesă','S4   Transfer\nX și Y spre B\nstabilizare','S5   Coborâre\nZ în B\npaletă în B','S6   Eliberare\npiesă depusă\n'+fmt(p['tp'])+' s','S7   Ridicare\nZ sus\nîn gol','S8   Revenire\nX și Y spre A\nstabilizare','S9   Contor\nN ← N + 1\nsfârșit ciclu']
for j,label in enumerate(labels):
 i=j if j<5 else 9-j
 x=14+i*405
 y=30 if j<5 else 371
 box(x,y,350,220,label,mint if j in (4,8) else warm if j in (2,6) else blue,39)
 if j in range(1,5):arrow((x-55,y+110),(x,y+110))
 if j>5:arrow((x+405,y+110),(x+350,y+110))
arrow((1809,250),(1809,371))
arrow((189,371),(189,250))
text(1000,309,'S9 → S0      •      S5 necesită X și Y stabilizate și paletă confirmată',1450,36,True)
text(1000,661,'Transfer și revenire   •   X: '+fmt(p['tX'])+' s     Y: '+fmt(p['tY'])+' s     Stabilizare adoptată: '+fmt(b['settle'])+' s la fiecare sosire',1960,39)
box(14,733,1972,225,'Din orice stare, cererea de urgență declanșează secvența din figura 6.1.\nDupă eliminarea cauzei, resetarea manuală permite revenirea în S0.\nReluarea ciclului necesită o nouă comandă START.','#fbe8e5',39)
save('secventa')
start(930)
text(1000,59,'Circuit separat de PLC-ul de proces    •    Obiectiv PL d, categoria 3',1960,46,True)
for i,label in enumerate(['Urgență\n2 canale NC','Gard, ușă\nși scanner','Limitatoare\nX, Y, Z']):
 y=140+201*i
 box(12,y,384,153,label,'#fbe8e5',41)
 if mixed and i==2:
  arrow((396,y+76),(488,y+76),(488,490),(529,490))
  arrow((835,306),(835,110),(1518,110),(1518,435),(1543,435))
 else:arrow((396,y+76),(458,y+76),(458,417),(529,417))
box(529,306,373,222,'Controler de\nsiguranță\n2 canale',warm,41)
arrow((902,417),(980,417))
box(980,306,438,222,'SS1\nfrânare controlată\npână la oprire',blue,41)
arrow((1418,417),(1481,417),(1481,218),(1543,218))
box(1543,138,442,160,'Frână Z închisă\nși confirmată',mint,39)
arrow((1764,298),(1764,361))
box(1543,361,442,159,'STO pe 2 canale\nîn cel mult 1,0 s',mint,39)
arrow((1764,520),(1764,580))
box(1543,580,442,154,'Contactor principal\nla 1,5 s',mint,39)
text(973,196,'SLS în reglaj   •   v ≤ 250 mm/s\nDepășirea limitei cere oprirea.',877,40,True)
arrow((714,261),(714,306))
arrow((1543,659),(714,659),(714,528))
text(1105,612,'Diagnostic prin contact auxiliar',763,38)
text(1000,810,'Limitatoare fizice NC → STO pe două canale. Timpii propuși se verifică la recepție.' if mixed else 'Timpi propuși de la cerere. Se verifică la recepție cu sarcină și în gol.',1950,39,True)
text(1000,878,'Resetarea restabilește autorizarea. Repornirea se comandă separat.',1950,37)
save('siguranta')

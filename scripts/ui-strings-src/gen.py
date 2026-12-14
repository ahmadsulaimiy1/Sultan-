# Builds js/ui-strings.fr.js and js/ui-strings.yo.js from d1-d4.py (English, French, Yoruba triples).
# Run: python3 scripts/ui-strings-src/gen.py
import json, os
HERE=os.path.dirname(os.path.abspath(__file__))
R=os.path.join(HERE,'..','..')+'/'
D=[]
for f in ['d1','d2','d3','d4']:
    g={};exec(open(os.path.join(HERE,'%s.py'%f)).read(),g);D+=g['D']
names={'Royal':('Royal','Ti Ọba'),'Clear':('Clair','Ìmọ́lẹ̀'),'Midnight':('Minuit','Òru')}
for a in names:
    for b in names:
        if a==b: continue
        D.append(("%s edition. Switch to %s."%(a,b),"Édition %s. Passer à %s."%(names[a][0],names[b][0]),"Ẹ̀dà %s. Yí padà sí %s."%(names[a][1],names[b][1])))
seen={}
for e,f,y in D:
    if e in seen and seen[e]!=(f,y): print('dup',e)
    seen[e]=(f,y)
WF={'January':'janvier','February':'février','March':'mars','April':'avril','May':'mai','June':'juin','July':'juillet','August':'août','September':'septembre','October':'octobre','November':'novembre','December':'décembre',
'Jan':'janv.','Feb':'févr.','Mar':'mars','Apr':'avr.','Jun':'juin','Jul':'juil.','Aug':'août','Sep':'sept.','Sept':'sept.','Oct':'oct.','Nov':'nov.','Dec':'déc.',
'Monday':'lundi','Tuesday':'mardi','Wednesday':'mercredi','Thursday':'jeudi','Friday':'vendredi','Saturday':'samedi','Sunday':'dimanche','Mon':'lun.','Tue':'mar.','Wed':'mer.','Thu':'jeu.','Fri':'ven.','Sat':'sam.','Sun':'dim.'}
WY={'January':'Oṣù Ṣẹ́rẹ́','February':'Oṣù Èrèlè','March':'Oṣù Ẹrẹ̀nà','April':'Oṣù Ìgbé','May':'Oṣù Ẹ̀bibi','June':'Oṣù Òkúdu','July':'Oṣù Agẹmọ','August':'Oṣù Ògún','September':'Oṣù Owewe','October':'Oṣù Ọ̀wàrà','November':'Oṣù Bélú','December':'Oṣù Ọ̀pẹ',
'Jan':'Ṣẹ́rẹ́','Feb':'Èrèlè','Mar':'Ẹrẹ̀nà','Apr':'Ìgbé','Jun':'Òkúdu','Jul':'Agẹmọ','Aug':'Ògún','Sep':'Owewe','Sept':'Owewe','Oct':'Ọ̀wàrà','Nov':'Bélú','Dec':'Ọ̀pẹ',
'Monday':'Ọjọ́ Ajé','Tuesday':'Ọjọ́ Ìsẹ́gun','Wednesday':'Ọjọ́rú','Thursday':'Ọjọ́bọ̀','Friday':'Ọjọ́ Ẹtì','Saturday':'Ọjọ́ Àbámẹ́ta','Sunday':'Ọjọ́ Àìkú','Mon':'Ajé','Tue':'Ìsẹ́gun','Wed':'Ọjọ́rú','Thu':'Ọjọ́bọ̀','Fri':'Ẹtì','Sat':'Àbámẹ́ta','Sun':'Àìkú'}
RF=[[r'^(\d+) / (\d+) read today$','$1 / $2 lus aujourd’hui'],[r'^\((.+) left\)$','(encore $1)'],[r'^(.+) left$','encore $1'],[r'^Closes in (.+)$','Ferme dans $1'],[r'^Opens in (.+)$','Ouvre dans $1'],[r'^(\d+) of (\d+)$','$1 sur $2'],[r'^of (\d+)$','sur $1'],[r'^Dhikr (\d+) of (\d+)$','Dhikr $1 sur $2']]
RY=[[r'^(\d+) / (\d+) read today$','$1 / $2 tí a kà lónìí'],[r'^\((.+) left\)$','(ó ku $1)'],[r'^(.+) left$','ó ku $1'],[r'^Closes in (.+)$','Yóò tì ní $1'],[r'^Opens in (.+)$','Yóò ṣí ní $1'],[r'^(\d+) of (\d+)$','$1 nínú $2'],[r'^of (\d+)$','nínú $1'],[r'^Dhikr (\d+) of (\d+)$','Dhikr $1 nínú $2']]
for l,i,W,RL in [('fr',0,WF,RF),('yo',1,WY,RY)]:
    m={e:v[i] for e,v in seen.items() if v[i]!=e}
    out={'lang':l,'map':m,'words':W,'rules':RL}
    open(R+'js/ui-strings.%s.js'%l,'w').write('/* Phrasebook for js/ui-i18n.js — generated; edit the source lists, not this file. */\nwindow.__UI_STR = '+json.dumps(out,ensure_ascii=False)+';\n')
    print(l,len(m))

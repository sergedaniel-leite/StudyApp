from pathlib import Path
import json, math
from collections import Counter
owner=Path(__file__).resolve().parents[1] / 'backend/content'
prefix='@@studysprint-blocks@@'
stats=Counter()
public=Counter()
subjects=set()
for n,slug in ('maths','mathematiques'),('physique','physique-chimie'):
 p=owner/f'seconde_{n}.json'
 data=json.loads(p.read_text())
 assert len(data['chapters'])>=8
 orders=set(); titles=set()
 for c in data['chapters']:
  assert c['level']=='2nde' and c['subject']==slug,(n,c['title'],c['level'])
  assert c['title'] not in titles and c['order_index'] not in orders,c
  titles.add(c['title']);orders.add(c['order_index'])
  assert c['summary'] and len(c['lessons'])>=2 and len(c['exercises'])>=6,c['title']
  subjects.add(c['subject']); stats[f'{n}_chapters']+=1
  for l in c['lessons']:
   assert l['title'] and l['body']
   if l['body'].startswith(prefix):
    blocks=json.loads(l['body'][len(prefix):])
    assert blocks and all(b['type'] in ('paragraph','formula','note','example','list') for b in blocks)
   stats['lessons']+=1
  exnames=set()
  for i,e in enumerate(sorted(c['exercises'],key=lambda x:x['order_index'])):
   assert e['title'] not in exnames and e['statement'] and len(e['steps'])>=2 and e['correction'] and e['correct_answer'] is not None,(n,c['title'],e)
   assert e['exercise_type'] in ('mcq','text') and e['difficulty'] in (1,2,3) and e['points']>0
   exnames.add(e['title'])
   stats[f'{n}_exercises']+=1
   if e['exercise_type']=='mcq':
    assert len(set(e['options']))==len(e['options'])>=2 and e['correct_answer'] in e['options'],e
   else:
    assert not e.get('options'),e
   if not (v:=e.get('diagram')): continue
   assert v['type']=='seconde_visual' and v['kind'] in ('graph','table','optics','circuit'),v
   if v['kind']=='table':
    assert 2<=len(v['headers'])<=8 and len(v['rows'])>=1 and all(len(r)==len(v['headers']) for r in v['rows']),v
   elif v['kind']=='graph':
    a,b,c1,d=(v[k] for k in ('xMin','xMax','yMin','yMax'))
    assert a<b and c1<d and len(v['points'])>=2 and all(a<=x<=b and c1<=y<=d and math.isfinite(x) and math.isfinite(y) for x,y in v['points']),v
   stats['diagrams']+=1
   if i<5: public[n]+=1
  assert len({e['order_index'] for e in c['exercises']})==len(c['exercises'])
  assert set(e['difficulty'] for e in c['exercises'])=={1,2,3}
print(dict(stats),'public figures',dict(public))

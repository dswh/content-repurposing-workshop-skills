"""Run from a brand folder. Keep one independently recoverable record for each call."""
from pathlib import Path
import argparse, json, shutil, hashlib, os, fcntl
def digest(p):
    with p.open('rb') as stream:
        return hashlib.file_digest(stream,'sha256').hexdigest()
def under(root,file):
    p=(root/file).resolve()
    if not p.is_relative_to(root) or not p.is_file() or not p.stat().st_size or p.relative_to(root).parts[0]=='logs':
        raise ValueError('Expected a nonempty output in this campaign outside logs: '+str(file))
    return p
def safe(s):
    if not s or not all(c.isalnum() or c in '-_' for c in s):
        raise ValueError('Use a short slug for the skill and step.')
    return s
def log():
    a=argparse.ArgumentParser(description=__doc__)
    for k in ('skill','step','prompt','inputs','check'): a.add_argument('--'+k, required=True)
    a.add_argument('--tools',default='Codex')
    a.add_argument('--status',choices=['done','partial','blocked','revised','failed'],default='done')
    a.add_argument('--credits',type=int,default=0)
    a.add_argument('files',nargs='+')
    o=a.parse_args()
    root=Path.cwd()
    skill=safe(o.skill.lstrip('$')); step=safe(o.step)
    results=[under(root,x) for x in dict.fromkeys(o.files)]
    store=root/'logs'; store.mkdir(exist_ok=True)
    index=store/'runs.jsonl'
    with index.open('a+',encoding='utf8') as f:
        fcntl.flock(f,fcntl.LOCK_EX)
        f.seek(0)
        n=len(f.readlines())+1
        name=f'{n:02}-{skill}-{step}'
        run=store/name;run.mkdir()
        rec=dict(brand=root.name,run=n,skill=skill,step=step,prompt=o.prompt,inputs=o.inputs,tools=o.tools,status=o.status,check=o.check,credits=o.credits,outputs=[])
        source=Path(__file__).resolve().parents[1]/'skills'/skill/'SKILL.md'
        if source.exists():
            rec['skill_sha256']=digest(source)
            shutil.copyfile(source,run/'skill-used.md')
        for p in results:
            relative=p.relative_to(root); target=run/'files'/relative
            target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target)
            rec['outputs'].append(dict(path=str(relative),snapshot=str(target.relative_to(root)),bytes=target.stat().st_size,sha256=digest(target)))
        (run/'run.json').write_text(json.dumps(rec,indent=2,ensure_ascii=False)+'\n')
        f.write(json.dumps(rec,ensure_ascii=False)+'\n');f.flush();os.fsync(f.fileno())
    print(name,len(results),'files saved')
if __name__=='__main__': log()

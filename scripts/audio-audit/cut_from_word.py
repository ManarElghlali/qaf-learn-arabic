# Cuts a doubled-letter (shaddah + tanween) tile out of its accepted whole-word take in /tmp/audit-soft, from the time the doubled letter starts, then has both listeners review it. Run after regen_targeted.py SET=shadtan.
import subprocess,os,sys,json
os.environ['SET']='shadtan'; sys.argv=sys.argv[:1]
src=open('/dev-server/scripts/audio-audit/regen_targeted.py').read()
exec(src[:src.index('with cf.ThreadPoolExecutor')])
S='\u0651'
C=[(f"م{S}\u064b\u0627",f"سُم{S}\u064b\u0627",0.37),(f"م{S}\u064c",f"أُم{S}\u064c",0.25),(f"ش{S}\u064c",f"عُش{S}\u064c",0.30),(f"ط{S}\u064d",f"خَط{S}\u064d",0.46),(f"ب{S}\u064d",f"دُب{S}\u064d",0.56),(f"خ{S}\u064d",f"فَخ{S}\u064d",0.335)]
rules=dict(T)
for u,w,t0 in C:
    src_=f"{N}/w-{key(w)}.mp3"; m=f"/tmp/audit-soft/cut-{key(u)}.wav"; o=f"/tmp/audit-soft/cut-u-{key(u)}.mp3"
    # the accepted word take already has 40ms lead-in and 80ms tail padding
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src_,'-af',f'atrim=start={t0},asetpts=PTS-STARTPTS,afade=t=in:d=0.012','-ac','1',m],check=True)
    mean,mx=vol(m); g=min(-17.3-mean,-1.5-mx)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',m,'-af',f'volume={g:.1f}dB,adelay=40','-ac','1','-b:a','64k',o],check=True)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout.strip()
    v=[review(mm,u,rules[u],o) for mm in ("google/gemini-3.1-pro-preview","google/gemini-3.8-flash")]
    print(u,'from',w,d,'gain %.1f'%g,[(x['match'],x['heard'],x['issues'][:90]) for x in v])

# Targeted re-record of owner-flagged unit clips with a delivery brief (soft / emphasised / natural long / tanween).
# Usage: SET=short|long|tanween|reading|maddread|tanread|shadtan python3 regen_targeted.py [sounds...]  -> accepted takes land in /tmp/audit-soft/<kind>-<key>.mp3 (u = isolated sound, w = whole word) for inspection before install.
# Same voice, model and two-listener acceptance as regen.py. Never list the owner's own shaddah recordings here.
import json,base64,os,requests,subprocess,re,sys,concurrent.futures as cf,time
K=os.environ['LOVABLE_API_KEY'];N='/tmp/audit-soft';os.makedirs(N,exist_ok=True)
key=lambda s:'-'.join(format(ord(c),'04x') for c in s)
SOFT="Short vowel only: short and crisp, not stretched, not the letter name. Deliver it softly and gently in a calm, relaxed, natural voice at normal volume: no emphasis, no stress, no force, not loud, not harsh, not exaggerated."
SUK="Sukoon: the consonant alone, with no vowel at all before or after it. Articulate the consonant itself clearly and with firm emphasis so a child hears exactly which letter it is, in a calm, soft, pleasant voice (not shouted). For ق ب ج د a brief crisp release (qalqalah) is right, but never a full vowel."
LONG="Long vowel (madd, two counts): the vowel is clearly long but only naturally long, as it sounds inside a normally spoken word - about twice a short vowel, roughly half a second. Do not over-stretch it, do not drag, sing or chant it, no rising or wavering pitch, no fade-out. One steady, soft, calm syllable at normal speaking pace."
def tanween(t,spoken):
  return f"Tanween: pronounce {t} exactly as {spoken}: the consonant with its short vowel, immediately followed by one clear final n sound. Do not add any vowel after the n, do not omit the n, and do not say the letter name or a full word. Speak once, clearly, softly and naturally at normal speaking pace."
WORD="Whole word: read it once, exactly as vowelled, as one smooth continuous word at natural normal speed. Pronounce every vowel mark exactly as written even if the dictionary form differs, do not add ال, and pronounce the final vowel. Deliver it softly, gently and clearly in a calm, relaxed, natural voice: no emphasis or stress on any syllable, no heavy, dramatic, harsh or exaggerated tone, no stretched vowels."
MADDW="Whole word containing a long vowel (madd): read it once, exactly as vowelled, as one smooth continuous word at natural normal speaking speed. Pronounce every letter properly and every vowel mark exactly as written, do not add ال, and pronounce the final vowel. The long vowel must be clearly long but only naturally long, as in everyday speech (about twice a short vowel): do not over-stretch, drag, sing or chant it; short vowels stay short. Soft, gentle, clear, calm voice with no emphasis or stress on any syllable."
TWW="Whole word ending in tanween: read it once, exactly as vowelled, as one smooth continuous word at natural normal speaking speed. Pronounce every letter properly and every vowel mark exactly as written, and do not add ال. The final tanween is fully pronounced, never pausal: fathatan = short 'an' (the supporting alif is silent, ةً = tan, ءً = hamza + an), kasratan = short 'in' (ةٍ = tin), with one clear final n and nothing after it. A letter with sukoon has no vowel after it. Soft, gentle, clear, calm voice with no emphasis or stress on any syllable, no heavy or exaggerated tone, no stretched vowels."
TWM=TWW.replace("no stretched vowels.","short vowels stay short.")+" The word contains a long vowel (madd): it must be clearly long but only naturally long, as in everyday speech (about twice a short vowel); do not over-stretch, drag, sing or chant it."
SHW=TWW+" The letter with shaddah is a doubled consonant: hold it naturally, as in careful everyday speech, smoothly joined to the vowel before it and followed by its tanween (an / un / in). Do not shorten it to a single consonant, do not split it with a pause, and do not exaggerate or force it."
SAY={}  # text sent to the voice when it differs from the lesson text (the voice reads the mark name aloud if asked for a bare doubled letter)
def shtan(t,spoken,latin):
  SAY[t]=spoken
  return f"Doubled consonant with a final n: say exactly {spoken} ({latin}). Begin directly on the consonant and hold it clearly longer than a single consonant, about twice as long, as one continuous doubled sound with no vowel before it and no gap; then its short vowel exactly as marked; then one clear final n. Nothing after the n. Never say the name of a letter or of a mark, and no full word. Speak once, clearly, softly and naturally, not forced or exaggerated."
WORDS=(WORD,MADDW,TWW,TWM,SHW)
SAY["سُم\u0651\u064b\u0627"]="سُمَّنْ"  # owner: the ending must be heard as مَّنْ (doubled m, short a, clear n)
SETS={"short":[(t,SOFT) for t in "رَ سَ شَ صَ رُ أِ صِ".split()]+[(t,SUK) for t in "أْ بْ جْ حْ دْ ضْ قْ".split()],
      "long":[(t,LONG) for t in "ثَا دَا عَا يَا ذَا فُو كُو يُو بُو ثُو شُو جِي ذِي عِي هِي".split()],
      "reading":[(t,SOFT) for t in "لَ مَ".split()]+[(t,WORD) for t in "رَجُلُ عِنَبُ عَسَلُ شَجَرُ بَقَرُ".split()],
      "maddread":[(t,LONG) for t in "رَا رُو حُو رِي وِي".split()]+[(t,MADDW) for t in "طَعَامُ دَارُ جِدَارُ عَالِمُ فَرَاشَةُ زَرَافَةُ حُوتُ ثُومُ فُولُ طُيُورُ عُصْفُورُ قُرُودُ خَرُوفُ سَرِيرُ طَرِيقُ قَرِيبُ بَرِيدُ طَوِيلُ سَرِيعُ".split()],
      "tanread":[(t,LONG) for t in "مَا وَا تَا بَا بِي صِي دُو سَا فَا شَا حَا جَا".split()]+[(t,TWW) for t in "بَحْرًا خُبْزًا مَدْرَسَةً بَصَلًا نَحْلَةٍ صَحْنٍ".split()]+[(t,TWM) for t in "مَاءً سَمَاءً دَوَاءً هَوَاءً كِتَابًا بَابًا طَرِيقًا طَبِيبًا عَصِيرًا صُنْدُوقًا سَاعَةً حَقِيبَةً سُلَحْفَاةٍ مِبْرَاةٍ غُرَابٍ تِمْسَاحٍ عَنْكَبُوتٍ شَاحِنَةٍ حَافِلَةٍ حِذَاءٍ فِنْجَانٍ".split()],
      # shaddah + tanween reading fixes; text is written shaddah-first (U+0651 then tanween), the order the word bank uses
      "shadtan":[(t,shtan(t,sp,la)) for t,sp,la in [("م\u0651\u064b\u0627","مَّنْ","mman"),("م\u0651\u064c","مُّنْ","mmun, with the vowel u"),("ش\u0651\u064c","شُّنْ","shshun, with the vowel u"),("ط\u0651\u064d","طِّنْ","ttin with emphatic t, with the vowel i"),("ب\u0651\u064d","بِّنْ","bbin"),("خ\u0651\u064d","خِّنْ","khkhin, with the vowel i")]]+[(t,SHW) for t in "سُم\u0651\u064b\u0627 أُم\u0651\u064c عُش\u0651\u064c خَط\u0651\u064d قِط\u0651\u064d دُب\u0651\u064d فَخ\u0651\u064d".split()],
      "tanween":[(t,tanween(t,spoken)) for t,spoken in [("أٌ","أُنْ"),("صٌ","صُنْ"),("ضٌ","ضُنْ"),("غٌ","غُنْ"),("زٍ","زِنْ")]]}
T=SETS[os.environ.get('SET','short')]
LEN={LONG:(0.55,1.0),MADDW:(0.6,1.5),TWM:(0.6,1.7),SHW:(0.5,1.5)}  # spoken length in seconds a take must fall in before any listener hears it
if len(sys.argv)>1: T=[x for x in T if x[0] in sys.argv[1:]]
SYS=("You are a strict Arabic phonetics reviewer auditing a children's reading app. You get a short teacher recording and the exact Arabic text it must say: usually one isolated sound (letter + mark), sometimes a whole word when the request says so. Report what you hear in fully vowelled Arabic, then judge: exact consonant (correct makhraj, e.g. ص vs س, ض vs د, ق vs ك), exact vowel or sukoon, nothing extra (no letter name, no extra syllable, no cut-off). "
     "Sukoon = the consonant alone with no vowel; a brief qalqalah release on ق ط ب ج د is correct and is NOT a vowel, and a very short neutral onset needed to make a stop audible is acceptable only if no clear vowel is heard. A long vowel (madd) must be heard as clearly long, never as a short vowel, and never over-stretched, sung or dragged. Also judge delivery against the brief given. match=true only if both pronunciation and delivery are right.")
SC={"type":"object","additionalProperties":False,"required":["heard","match","issues"],"properties":{"heard":{"type":"string"},"match":{"type":"boolean"},"issues":{"type":"string"}}}
def vol(f):
  o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
  return float(re.search(r'mean_volume: ([-0-9.]+)',o).group(1)),float(re.search(r'max_volume: ([-0-9.]+)',o).group(1))
def tts(t,rule,a):
  k='w' if rule in WORDS else 'u'
  p=f"Read only this single Arabic word, once, like a calm female teacher. Say nothing else. {rule} Word: {SAY.get(t,t)}" if k=='w' else f"Say only this one isolated Arabic sound, once, like a calm female teacher. Do not say the letter's name or any other words. {rule} Sound: {SAY.get(t,t)}"
  x=requests.post("https://ai.gateway.lovable.dev/v1/audio/speech",headers={"Authorization":"Bearer "+K},json={"model":"google/gemini-3.1-flash-tts-preview","stream_format":"audio","contents":[{"role":"user","parts":[{"text":p}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Kore"}}}}},timeout=150)
  if x.status_code==402: raise SystemExit('credits')
  if x.status_code!=200: return None
  w=f"{N}/raw-{key(t)}-{a}.wav";m=w[:-4]+".trim.wav";o=f"{N}/take-{key(t)}-{a}.mp3";open(w,'wb').write(x.content)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse','-ac','1',m])
  try: mean,mx=vol(m)
  except Exception: return None
  if rule in LEN:
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',m],capture_output=True,text=True).stdout or 0)
    if not LEN[rule][0]<=d<=float(os.environ.get('LENMAX',LEN[rule][1])): return 'len %.2f'%d  # LENMAX: wider ceiling for sibilant onsets or long words
  g=min(-17.3-mean,-1.5-mx)  # match the existing clips' average level without clipping
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',m,'-af',f'volume={g:.1f}dB,adelay=40,apad=pad_dur=0.08','-ac','1','-b:a','64k',o]);return o
def review(m,t,rule,f):
  b=base64.b64encode(open(f,'rb').read()).decode()
  for a in range(3):
    try:
      x=requests.post("https://ai.gateway.lovable.dev/v1/chat/completions",headers={"Authorization":"Bearer "+K},json={"model":m,"messages":[{"role":"system","content":SYS},{"role":"user","content":[{"type":"text","text":("Expected whole word (spoken once, continuously; judge every letter and every vowel mark, including the final vowel): " if rule in WORDS else "Expected sound: ")+f"{t}\nDelivery brief: {rule}"},{"type":"input_audio","input_audio":{"data":b,"format":"mp3"}}]}],"response_format":{"type":"json_schema","json_schema":{"name":"a","strict":True,"schema":SC}}},timeout=150)
      if x.status_code==402: raise SystemExit('credits')
      if x.status_code==200: return json.loads(x.json()['choices'][0]['message']['content'])
    except SystemExit: raise
    except Exception: pass
    time.sleep(3)
  return {"match":False,"heard":"","issues":"review failed"}
def go(it):
  t,rule=it;out={"text":t,"ok":False,"tries":[]}
  for a in range(int(os.environ.get('TRIES','5'))):
    f=tts(t,rule,a)
    if not f or f.startswith("len "): out["tries"].append(f or "tts failed"); continue
    v=review("google/gemini-3.1-pro-preview",t,rule,f)
    if v['match']: v2=review("google/gemini-3.8-flash",t,rule,f)
    else: v2=None
    if v['match'] and v2['match']:
      os.replace(f,f"{N}/{'w' if rule in WORDS else 'u'}-{key(t)}.mp3"); out["ok"]=True; out["take"]=a; break
    out["tries"].append((v2 or v)['heard']+" | "+(v2 or v)['issues'][:120])
  return out
with cf.ThreadPoolExecutor(7) as ex: R=list(ex.map(go,T))
json.dump(R,open(N+'/report.json','w'),ensure_ascii=False,indent=1)
for r in R: print(r['text'],'OK take %d'%r['take'] if r['ok'] else 'FAILED',*([] if r['ok'] else r['tries']),sep='\n   ' if not r['ok'] else ' ')

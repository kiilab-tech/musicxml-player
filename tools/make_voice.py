import pyopenjtalk, pyworld as pw, numpy as np, soundfile as sf, json
F0=240.0; OUT=24000
base={'C':'ド','D':'レ','E':'ミ','F':'ファ','G':'ソ','A':'ラ','B':'シ'}
suf={0:'',1:'シャープ',-1:'フラット',2:'ダブルシャープ',-2:'ダブルフラット'}
from scipy.signal import resample_poly
sprite=[];meta={};pos=0;res=[]
def run(L,a):
    t=base[L]+suf[a]
    x,sr=pyopenjtalk.tts(t,speed=1.0 if a==0 else 1.15); x=x.astype(np.float64)/32768
    f0,tt=pw.harvest(x,sr,frame_period=5); sp=pw.cheaptrick(x,f0,tt,sr); ap=pw.d4c(x,f0,tt,sr)
    v=f0>0
    y=pw.synthesize(np.where(v,F0,0.0),sp,ap,sr,5.0)
    y=resample_poly(y,1,sr//OUT)
    n=len(y)//120; e=np.array([np.sqrt(np.mean(y[i*120:(i+1)*120]**2)) for i in range(n)])  # 5ms
    on=np.where(e>e.max()*0.03)[0]; s,t2=max(0,on[0]-1),min(n,on[-1]+2)
    y=y[s*120:t2*120]; e=e[s:t2]; vv=np.resize(v[s:t2],len(e))
    if a==0: h=int(len(e)*0.6)
    else:
        q=e<e.max()*0.06
        # 最後の促音・破裂音の前の無音を探し、その直前の母音で伸ばす
        runs=[];i=int(len(e)*.4)
        while i<len(e)-6:
            j=i
            while j<len(e) and q[j]: j+=1
            if j>i: runs.append((j-i,i))
            i=j+1
        c=max(runs)[1] if runs else len(e)   # いちばん長い無音の手前
        pre=[i for i in range(c) if vv[i] and e[i]>e.max()*.4]; h=max(pre[-1]-10,0)
    y=y/np.sqrt(np.mean(y[max(0,h-8)*120:(h+8)*120]**2))*0.16
    y=np.clip(y,-.98,.98); return t,y,h,e
for a in suf:
  for L in base:
    t,y,h,e=run(L,a)
    meta[f'{L}{a}']=[pos,len(y),h*120]; sprite+=[y,np.zeros(480)]; pos+=len(y)+480
    print(t,round(len(y)/OUT,2),'hold',round(h*.005,2),''.join(str(min(9,int(k/e.max()*9.9))) for k in e[::3]))
sf.write('voice/doremi.wav',np.concatenate(sprite),OUT,subtype='PCM_16')
json.dump({'rate':OUT,'f0':F0,'names':meta},open('voice/doremi.json','w'))

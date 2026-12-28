# おどけ声：意味のない音節を合成し、声の響き（スペクトル）を上にずらして小さな体の声にする
import pyopenjtalk, pyworld as pw, numpy as np, soundfile as sf, json
from scipy.signal import resample_poly
F0=240.0; OUT=24000; UP=1.38
syl=['ポ','ピ','バ','ニャ','ム','ヨ','ビ','ドゥ','パ','ケ','ブ','ミョ']
sprite=[];meta={};pos=0
for i,t in enumerate(syl):
    x,sr=pyopenjtalk.tts(t,speed=0.9); x=x.astype(np.float64)/32768
    f0,tt=pw.harvest(x,sr,frame_period=5); sp=pw.cheaptrick(x,f0,tt,sr); ap=pw.d4c(x,f0,tt,sr)
    k=np.arange(sp.shape[1]); src=np.minimum(k/UP,k[-1])
    sp=np.exp(np.array([np.interp(src,k,np.log(r)) for r in sp])); ap=np.array([np.interp(src,k,r) for r in ap])
    y=pw.synthesize(np.where(f0>0,F0,0.0),sp.copy(order='C'),ap.copy(order='C'),sr,5.0)
    y=resample_poly(y,1,sr//OUT)
    e=np.array([np.sqrt(np.mean(y[j:j+120]**2)) for j in range(0,len(y)-119,120)])
    on=np.where(e>e.max()*0.03)[0]; s,z=max(0,on[0]-1),min(len(e),on[-1]+2)
    y=y[s*120:z*120]; e=e[s:z]; h=int(len(e)*0.6)
    y=np.clip(y/np.sqrt(np.mean(y[max(0,h-8)*120:(h+8)*120]**2))*0.16,-.98,.98)
    meta[str(i)]=[pos,len(y),h*120]; sprite+=[y,np.zeros(480)]; pos+=len(y)+480
    print(t,round(len(y)/OUT,2),end='  ')
sf.write('voice/odoke.wav',np.concatenate(sprite),OUT,subtype='PCM_16')
json.dump({'rate':OUT,'f0':F0,'names':meta},open('voice/odoke.json','w')); print()

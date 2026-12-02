# Genera el "pulso" de una canción (la fuerza del ritmo 25 veces por segundo) para que el disco lata con la música.
# Uso:  python3 tools/make-pulse.py <nombre-sin-mp3> <ruta-al-mp3> data/pulse/<nombre-sin-mp3>.json
# Necesita: ffmpeg, numpy y scipy. (Si no quieres hacerlo tú, avísale a Claude y lo genera.)
import sys, os, json, base64, subprocess, urllib.parse, numpy as np
from scipy.signal import stft
SR=22050; FPS=25; HOP=SR//FPS   # 882 muestras = 40 ms
def analyze(path):
    raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,dtype=np.float32)
    f,t,Z=stft(x,fs=SR,nperseg=2048,noverlap=2048-HOP,boundary=None,padded=False)
    S=np.abs(Z)**2
    def band(lo,hi):
        m=(f>=lo)&(f<hi); return np.log1p(1000*S[m].sum(axis=0))
    low=band(40,220); mid=band(220,2500); hi=band(2500,9000)
    def flux(e):
        d=np.diff(e,prepend=e[0]); d=np.maximum(0,d)
        k=np.array([.25,.5,.25]); return np.convolve(d,k,mode='same')
    fl=0.6*flux(low)/ (np.percentile(flux(low),97)+1e-9)+0.3*flux(mid)/(np.percentile(flux(mid),97)+1e-9)+0.1*flux(hi)/(np.percentile(flux(hi),97)+1e-9)
    lvl=(low-low.min())/(np.ptp(low)+1e-9)
    env=0.8*fl+0.2*lvl
    env=env/(np.percentile(env,97)+1e-9)
    env=np.clip(env,0,1)
    # el cuadro i corresponde al instante i/FPS (centro de ventana ~ 46 ms antes de lo que "se oye"; se compensa 1 cuadro)
    return (env*255).astype(np.uint8)
if __name__=='__main__':
    stem=sys.argv[1]; path=sys.argv[2]; out=sys.argv[3]
    a=analyze(path)
    open(out,'w').write(json.dumps({'fps':FPS,'n':int(len(a)),'d':base64.b64encode(a.tobytes()).decode()},separators=(',',':')))
    print(stem,len(a),'frames', round(len(a)/FPS),'s')

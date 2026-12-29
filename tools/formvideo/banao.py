#!/usr/bin/env python3
# 🎥 29-12: "उसको एक वीडियो पूरा बना के दो, उसे देखकर वो आगे काम करे". दृश्य = hi/NN.jpg, en/NN.jpg · बोली = bol.json · आवाज़ = Piper (मुफ़्त, मशीन पर ही). नतीजा media/form-hi.mp4, form-en.mp4
import json,subprocess,wave,os
D=os.path.dirname(os.path.abspath(__file__)); B=json.load(open(D+'/bol.json',encoding='utf-8')); V={'hi':'hi_IN-priyamvada-medium','en':'en_US-amy-medium'}; os.makedirs('t',exist_ok=True); os.makedirs('media',exist_ok=True)
ff=lambda *a:subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
for k,L in B.items():
    S=[]; tot=0
    for i,t in enumerate(L):
        w=f't/{k}{i}.wav'; subprocess.run(['piper','-m',V[k],'--data-dir','voices','--length-scale','1.12','-f',w],input=t,text=True,check=True); q=wave.open(w); n=q.getnframes()/q.getframerate()+.7; tot+=n; fr=round(n*25)
        ff('-loop','1','-framerate','25','-t',f'{n:.2f}','-i',f'{D}/{k}/{i:02d}.jpg','-i',w,'-filter_complex',f'[0]fade=t=in:st=0:d=0.25,format=yuv420p[v];[1]apad,aresample=44100[a]','-map','[v]','-map','[a]','-t',f'{n:.2f}','-c:v','libx264','-preset','slow','-crf','27','-tune','stillimage','-c:a','aac','-b:a','64k','-ac','1',f't/{k}{i}.mp4'); S.append(f"file '{k}{i}.mp4'")
    open(f't/{k}.txt','w').write('\n'.join(S)); ff('-f','concat','-safe','0','-i',f't/{k}.txt','-af','loudnorm=I=-15:TP=-1.5','-c:v','copy','-c:a','aac','-b:a','64k','-ar','44100','-movflags','+faststart',f'media/form-{k}.mp4'); print('BANA',k,round(tot),'sec',os.path.getsize(f'media/form-{k}.mp4')//1024,'KB')

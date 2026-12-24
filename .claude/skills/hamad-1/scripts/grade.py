import cv2,numpy as np,subprocess as S
W,H=576,1024
i=S.Popen(['ffmpeg','-v','error','-c:v','libvpx-vp9','-i','assets/cut2.webm','-f','rawvideo','-pix_fmt','bgra','-'],stdout=S.PIPE)
o=S.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','16','-row-mt','1','-cpu-used','5','-deadline','good','-g','30','-auto-alt-ref','0','assets/man.webm'],stdin=S.PIPE)
yy=np.linspace(0,1,H)[:,None,None];xx=np.linspace(-1,1,W)[None,:,None]
L=(np.clip(1.08-np.maximum(0,yy-.50)*1.9,0,1.1)*np.clip(1-.30*np.maximum(0,np.abs(xx+.02)-.25),0,1)).astype(np.float32)
fx=np.clip((1-np.abs(np.linspace(-1,1,W)))/.42,0,1)**1.3;fy=np.clip((.93-np.linspace(0,1,H))/.30,0,1)**1.2
top=np.clip((np.linspace(0,1,H)-.38)/.08,0,1)[:,None]
M=((1-top)+top*fx[None,:])*fy[:,None]
C=np.array([1.07,.955,1.0],np.float32);n=0
while True:
    b=i.stdout.read(W*H*4)
    if len(b)<W*H*4:break
    im=np.frombuffer(b,np.uint8).reshape(H,W,4);A=im[...,3]
    f=im[...,:3].astype(np.float32)/255*C;y=f.mean(2,keepdims=True);f=y+(f-y)*.8
    f=np.clip(f,0,1)**1.22*.96*L
    c=cv2.morphologyEx((A>110).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    k,l,s,_=cv2.connectedComponentsWithStats(c)
    if k>1:
        big=np.isin(l,[q for q in range(1,k) if s[q,4]>3500]).astype(np.uint8)
        a=A*cv2.GaussianBlur(cv2.dilate(big,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)
    else:a=A.astype(np.float32)
    a=cv2.GaussianBlur(cv2.erode(a,np.ones((2,2),np.uint8)),(0,0),.6)*M
    o.stdin.write(np.dstack([np.clip(f,0,1)*255,a]).astype(np.uint8).tobytes());n+=1
o.stdin.close();o.wait();print(n)

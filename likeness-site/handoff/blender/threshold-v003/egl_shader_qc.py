"""Headless software GLES2 smoke test of the exact browser shaders and mesh."""
import os,ctypes as c,re,gzip,json,math
from pathlib import Path
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless';os.environ['LIBGL_ALWAYS_SOFTWARE']='1'
egl=c.CDLL('libEGL.so.1');gl=c.CDLL('libGLESv2.so.2')
P=c.c_void_p;I=c.c_int;U=c.c_uint;F=c.c_float;B=c.c_ubyte
def bind(lib,name,restype,*args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=list(args);return f
eglGetDisplay=bind(egl,'eglGetDisplay',P,P);eglInitialize=bind(egl,'eglInitialize',U,P,c.POINTER(I),c.POINTER(I));eglBindAPI=bind(egl,'eglBindAPI',U,U);eglChooseConfig=bind(egl,'eglChooseConfig',U,P,c.POINTER(I),c.POINTER(P),I,c.POINTER(I));eglCreatePbufferSurface=bind(egl,'eglCreatePbufferSurface',P,P,P,c.POINTER(I));eglCreateContext=bind(egl,'eglCreateContext',P,P,P,P,c.POINTER(I));eglMakeCurrent=bind(egl,'eglMakeCurrent',U,P,P,P,P)
d=eglGetDisplay(None);ma=I();mi=I();assert eglInitialize(d,c.byref(ma),c.byref(mi));assert eglBindAPI(0x30A0)
cfg=P();n=I();A=lambda *a:(I*len(a))(*a)
assert eglChooseConfig(d,A(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038),c.byref(cfg),1,c.byref(n)) and n.value
w,h=1280,720
surf=eglCreatePbufferSurface(d,cfg,A(0x3057,w,0x3056,h,0x3038));ctx=eglCreateContext(d,cfg,None,A(0x3098,2,0x3038));assert surf and ctx and eglMakeCurrent(d,surf,surf,ctx)
C=lambda name,ret,*args:bind(gl,name,ret,*args)
getString=C('glGetString',c.c_char_p,U)
cs=C('glCreateShader',U,U);source=C('glShaderSource',None,U,I,c.POINTER(c.c_char_p),c.POINTER(I));compile=C('glCompileShader',None,U);si=C('glGetShaderiv',None,U,U,c.POINTER(I));slog=C('glGetShaderInfoLog',None,U,I,c.POINTER(I),P)
cp=C('glCreateProgram',U);attach=C('glAttachShader',None,U,U);link=C('glLinkProgram',None,U);pi=C('glGetProgramiv',None,U,U,c.POINTER(I));plog=C('glGetProgramInfoLog',None,U,I,c.POINTER(I),P);use=C('glUseProgram',None,U)
root=Path('likeness-site/public/second-hand-archive');js=(root/'threshold-v3.js').read_text()
def shader(name,kind):
 s=re.search(r'const '+name+r'=`(.*?)`;',js,re.S).group(1).encode();obj=cs(kind);a=c.c_char_p(s);source(obj,1,c.byref(a),None);compile(obj);ok=I();si(obj,0x8B81,c.byref(ok));b=c.create_string_buffer(8192);slog(obj,len(b),None,b);assert ok.value,b.value.decode();return obj
prog=cp();attach(prog,shader('vs',0x8B31));attach(prog,shader('fs',0x8B30));link(prog);ok=I();pi(prog,0x8B82,c.byref(ok));b=c.create_string_buffer(8192);plog(prog,len(b),None,b);assert ok.value,b.value.decode();use(prog)
gen=C('glGenBuffers',None,I,c.POINTER(U));bindb=C('glBindBuffer',None,U,U);buffer=C('glBufferData',None,U,c.c_ssize_t,P,U);getA=C('glGetAttribLocation',I,U,c.c_char_p);enableA=C('glEnableVertexAttribArray',None,U);pointer=C('glVertexAttribPointer',None,U,I,U,B,I,P)
mesh=gzip.decompress((root/'assets/threshold/threshold-mesh.f32.gz').read_bytes());data=c.create_string_buffer(mesh);buf=U();gen(1,c.byref(buf));bindb(0x8892,buf);buffer(0x8892,len(mesh),data,0x88E4)
for name,size,offset in [('aPosition',3,0),('aNormal',3,12),('aColor',3,24),('aEmission',1,36)]:
 a=getA(prog,name.encode());assert a>=0;enableA(a);pointer(a,size,0x1406,0,40,P(offset))
getU=C('glGetUniformLocation',I,U,c.c_char_p);u3=C('glUniform3f',None,I,F,F,F);u1=C('glUniform1f',None,I,F);enable=C('glEnable',None,U);clearColor=C('glClearColor',None,F,F,F,F);clear=C('glClear',None,U);viewport=C('glViewport',None,I,I,I,I);draw=C('glDrawArrays',None,U,I,I);pixels=C('glReadPixels',None,I,I,I,I,U,U,P);err=C('glGetError',U)
enable(0x0B71);clearColor(.015,.024,.022,1);viewport(0,0,w,h)
for name,eye,accent,mirror in [('entry',(0,-4.03,1.55),(.84,.53,.31),0),('aperture',(0,2.85,1.55),(.80,.55,.30),0),('mirror',(0,2.85,1.55),(.92,.12,.07),1)]:
 clear(0x4100)
 for u,v in [('uEye',eye),('uRight',(1,0,0)),('uUp',(0,0,1)),('uForward',(0,1,0)),('uAccent',accent)]:u3(getU(prog,u.encode()),*v)
 u1(getU(prog,b'uAspect'),w/h);u1(getU(prog,b'uMirror'),mirror);draw(4,0,len(mesh)//40);px=(B*(w*h*4))();pixels(0,0,w,h,0x1908,0x1401,px);assert err()==0
 im=Image.frombytes('RGBA',(w,h),bytes(px)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
 im.save(Path('review/threshold')/('webgl-'+name+'.jpg'),quality=92)
 print(name,'extrema',im.getextrema())
print('GLES2_SHADER_QC_PASS',getString(0x1F02).decode(),getString(0x1F01).decode(),len(mesh)//40)

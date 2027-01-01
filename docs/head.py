# blender -b -t 2 -P docs/head.py
import bpy, math
from math import exp,sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
# Chin, jaw, cheekbones, brow and skull profiles (height, width, front, back)
profiles=[(-1.12,.08,.81,.74),(-1.07,.27,.93,.4),(-.95,.43,.98,-.1),(-.83,.56,.94,-.48),(-.68,.63,.97,-.69),(-.45,.67,.95,-.91),(-.22,.735,.947,-1.01),(0,.74,.91,-1.05),(.18,.738,.96,-1.06),(.4,.765,.931,-1.02),(.66,.755,.85,-.934),(.89,.675,.67,-.79),(1.08,.469,.421,-.559),(1.18,.21,.155,-.31),(1.205,.002,-.06,-.065)]
neck=[(-2.23,1.73,.69,-.9),(-2,1.5,.6,-.88),(-1.76,.78,.43,-.79),(-1.51,.49,.368,-.7),(-1.21,.421,.376,-.64),(-.94,.437,.49,-.63),(-.52,.56,.53,-.78)]
def loft(P,N,M,face):
 v=[];f=[]
 for j in range(M+1):
  u=j*(len(P)-1)/M;i=min(int(u),len(P)-2);t=u-i
  def interp(k):
   a,b,c,d=[P[max(0,min(len(P)-1,i+l))][k] for l in (-1,0,1,2)]
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
  z,w,h,r=map(interp,range(4))
  for k in range(N):
   a=2*pi*k/N;x=w*sin(a);q=abs(x);y=(h+r+(h-r)*cos(a))/2
   if face and cos(a)>0:
    def g(X,Z,W,H):return exp(-((q-X)/W)**2-((z-Z)/H)**2)
    e=z-.045+1.9*(q-.312)**2
    y+=.081*g(.42,-.24,.226,.21)+.067*g(.31,.16,.23,.092)-.116*g(.31,.017,.204,.113)+.067*g(.31,.012,.124,.067)-.041*g(.31,z-e,.151,.013)
    y+=.153*g(0,-.159,.093,.24)+.155*g(0,-.32,.128,.095)+.089*g(.115,-.35,.062,.054)-.056*g(.087,-.385,.033,.019)
    y+=.06*g(.06,-.543,.118,.034)+.084*g(0,-.632,.154,.045)-.045*g(.03,-.583+.19*q*q,.176,.012)-.042*g(.21,-.58,.037,.04)+.029*g(.048,-.458,.022,.061)
    y+=.04*g(.27,-.55,.142,.26)+.049*g(0,-.916,.175,.105)
   if not face:y+=.065*exp(-((q-.27+.19*(-z-1))/.064)**2)*cos(a)
   v.append((x,-y,z))
   if j:
    m=j*N+k;n=j*N+(k+1)%N;f.append((m-N,n-N,n,m))
 mesh=bpy.data.meshes.new('Contour');mesh.from_pydata(v,[],f);obj=bpy.data.objects.new('Portrait',mesh);bpy.context.collection.objects.link(obj)
loft(profiles,128,132,True);loft(neck,64,24,False)
for side in (-1,1):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=20,location=(side*.735,.016,-.15))
 for v in bpy.context.object.data.vertices:
  x,y,z=v.co;v.co=(.112*x+side*(.055*z-.08*exp(-6*(y*y+z*z))),.157*y+.047*z,.256*z)
bpy.ops.export_scene.gltf(filepath=bpy.path.abspath('public/portrait.glb'),export_normals=False,export_texcoords=False,export_materials='NONE')

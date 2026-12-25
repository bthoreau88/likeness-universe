"""Original website-only LIKENESS threshold installation. Blender 4.3.2.
Run: blender -b --factory-startup --python build_threshold.py -- /absolute/output
This is a promotional spatial study, not the G02 Room 14 greybox.
"""
import bpy, math, json, os, sys
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index("--")+1]) if "--" in sys.argv else Path.cwd()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=92
scene.world.color=(.008,.009,.012);scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=.2
def mat(name,c,rough=.6,metal=0,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
 m['lkn_emissive']=emit
 return m
materials={
 'plaster':mat('OVS / weathered green plaster',(.11,.15,.115),.88),
 'wall':mat('OVS / dark olive wainscot',(.065,.087,.066),.64),
 'wood':mat('OVS / smoked walnut',(.09,.046,.024),.52),
 'black':mat('OVS / char-blackened metal',(.018,.022,.019),.36,.45),
 'trim':mat('OVS / dull oxidized brass',(.31,.19,.083),.37,.68),
 'floor':mat('OVS / charcoal terrazzo',(.085,.086,.066),.34),
 'ceiling':mat('OVS / stained ivory ceiling',(.12,.12,.095),.95),
 'glass':mat('OVS / smoked dark mirror',(.026,.042,.036),.14,.85),
 'amber':mat('OVS / warm practical',(.88,.43,.11),.25,0,4.1),
 'teal':mat('OVS / fluorescent glass',(.19,.61,.48),.2,0,3.3),
 'ivory':mat('OVS / porcelain numbers',(.78,.66,.43),.62),
 'red':mat('OVS / red portal edge',(.78,.095,.045),.38,0,2.1)
}
def cube(name,loc,dim,material,bevel=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(materials[material])
 if bevel:
  m=o.modifiers.new('Machined edges','BEVEL');m.width=bevel;m.segments=2;m.affect='EDGES';n=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
 return o
def light(name,loc,color,energy,size=.65,kind='AREA',target=None):
 data=bpy.data.lights.new(name,kind);data.energy=energy;data.color=color
 if kind=='AREA':data.shape='DISK';data.size=size
 if kind=='POINT':data.shadow_soft_size=size
 o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=loc
 if target:o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
 return o
# 5m by 10m authored promotional installation. Not a motel-room plan.
cube('LKN_Floor',(0,0,-.08),(5.15,10.8,.16),'floor',.012)
cube('LKN_Ceiling',(0,0,2.9),(5.15,10.8,.15),'ceiling',.012)
for s in (-1,1):
 side='L' if s<0 else 'R'
 cube('Wall_'+side,(s*2.54,0,1.45),(.14,10.8,2.9),'plaster')
 cube('Wainscot_'+side,(s*2.45,0,.57),(.055,10.75,1.12),'wall',.008)
 cube('Base_'+side,(s*2.39,0,.10),(.075,10.75,.16),'wood',.012)
 cube('ChairRail_'+side,(s*2.37,0,1.17),(.095,10.75,.065),'trim',.012)
 for j,y in enumerate((-4.05,-2.05,-.05,1.95,3.95)):
  # Vertical wall divisions and reflection blades with tapered separation
  cube(f'Panel_{side}_{j}',(s*2.38,y,1.97),(.09,1.87,1.49),'wall',.01)
  cube(f'Reflection_{side}_{j}',(s*2.30,y,1.95),(.06,1.36,1.19),'glass',.01)
  for t in (-1,1):cube(f'Frame_{side}_{j}_{t}',(s*2.24,y+t*.72,1.95),(.055,.035,1.27),'trim',.008)
  cube(f'FrameTop_{side}_{j}',(s*2.23,y,2.59),(.055,1.48,.035),'trim',.008)
  cube(f'FrameBottom_{side}_{j}',(s*2.23,y,1.31),(.055,1.48,.035),'trim',.008)
 # trims and row of low path lights
 for j,y in enumerate((-3.4,-.9,1.6,4.1)):
  cube(f'PathLight_{side}_{j}',(s*2.34,y,.28),(.04,.4,.035),'amber',.008)
 # side ledge, bevel detail
 for j,y in enumerate((-2.8,.2,3.2)):
  cube(f'Buttress_{side}_{j}',(s*2.20,y,1.42),(.30,.15,2.77),'wood',.020)
  cube(f'ButtressTip_{side}_{j}',(s*2.025,y,1.42),(.045,.08,2.64),'trim',.006)
 # inset wall-mounted sconce housings
 for j,y in enumerate((-3.0,1.1)):
  cube(f'SconceMount_{side}_{j}',(s*2.17,y,2.02),(.13,.30,.42),'black',.02)
  cube(f'SconceGlass_{side}_{j}',(s*2.075,y,2.02),(.09,.20,.31),'amber',.025)
  light(f'WarmSconce_{side}_{j}',(s*1.98,y,2.05),(1,.56,.25),39,.18,'POINT')
# floor seam guides, dark centre, surrounding stepped brass rails
for x in (-1.92,-1.87,1.87,1.92):cube('Floor_Inlay',(x,0,.008),(.025,10.35,.012),'trim',.004)
for y in (-4.8,-2.4,0,2.4,4.8):cube('Tile_Seam',(0,y,.006),(4.80,.021,.008),'black')
# Repeated ceiling frames + long warm/green practicals.
for j,y in enumerate((-4.5,-2.25,0,2.25,4.5)):
 cube(f'CeilingBeam_{j}',(0,y,2.69),(4.93,.19,.20),'wood',.025)
 if j%2==0:
  cube(f'Fixture_{j}',(0,y+.32,2.73),(1.25,.22,.10),'black',.025)
  cube(f'FixtureGlass_{j}',(0,y+.32,2.667),(1.08,.13,.045),'teal',.014)
  light(f'TopPractical_{j}',(0,y+.32,2.60),(.39,.82,.67),25,.75,'AREA',(0,y+.32,0))
# End wall and doorway arch geometry: nested real rectangular planes.
cube('BackWall',(0,5.25,1.43),(5.08,.18,2.87),'wall')
cube('PortalRecess',(0,5.08,1.30),(2.25,.15,2.58),'black',.035)
cube('PortalGlass',(0,4.96,1.25),(1.76,.07,2.34),'glass',.009)
for j in range(3):
 y=4.76-j*.15; half=1.02+j*.09; height=2.59+j*.055
 for s in (-1,1):
  cube(f'PortalJamb_{j}_{s}',(s*half,y,height/2),(.13,.16,height),'trim' if j==1 else 'wood',.018)
 cube(f'PortalLintel_{j}',(0,y,height),(2*half+.13,.16,.12),'trim' if j==1 else 'wood',.018)
# Vertical light seam is a spatial latch; no story mechanic is claimed.
cube('PortalSeam',(0,4.915,1.25),(.028,.035,2.30),'amber',.003)
for s in (-1,1):
 cube(f'PortalEdge_{s}',(s*.93,4.91,1.28),(.035,.04,2.40),'teal',.004)
cube('PortalHeader',(0,4.85,2.74),(1.86,.10,.19),'black',.015)
# Three overhead screen panes, oblique brass lines framing threshold.
for s in (-1,1):
 o=cube(f'PortalWing_{s}',(s*1.73,4.62,1.45),(.95,.09,2.72),'glass',.012);o.rotation_euler.z=s*.16
 cube(f'WingLight_{s}',(s*1.72,4.58,2.72),(.8,.055,.028),'amber',.005)
light('Portal teal wash',(0,4.36,2.47),(.18,.66,.53),165,.9,'AREA',(0,1.5,.8))
light('Portal tungsten seam',(0,4.82,1.29),(1,.38,.13),40,.12,'POINT')
light('Motivated camera-facing wall bounce',(-2.0,-3.75,2.35),(1,.70,.37),46,.85,'AREA',(0,-1,1.2))
# closed rear wall behind camera
cube('EntryBackWall',(0,-5.35,1.43),(5.08,.14,2.87),'wall')
# A tiny original abstract "slit" pattern above portal; no borrowed symbols.
for j in range(7):
 cube(f'HeaderSlit_{j}',((j-3)*.145,4.789,2.74),(.034,.025,.082 if j%2==0 else .045),'ivory',.002)
# Camera / composition
bpy.ops.object.camera_add(location=(.05,-4.60,1.44));cam=bpy.context.object;cam.name='OVS_Cine_Threshold_35mm';cam.rotation_euler=(Vector((0,4.95,1.34))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=28;cam.data.sensor_width=36;scene.camera=cam
# Keep original room geometry in editable source and exports.
scene['LKN_scope']='WEBSITE PROMOTIONAL THRESHOLD ONLY. Not Room 14; not game canon.'
scene['LKN_browser_bounds']='x -1.65..1.65, y -4.45..4.05, z eye 1.55'
scene['LKN_portal']='0,4.05,1.55; interaction threshold 1.40m'
# Save before renders; keep all authored mesh objects editable.
bpy.ops.wm.save_as_mainfile(filepath=str(out/'LKN_THRESHOLD_V003.blend'),compress=True)
# Export selected static meshes and authored lights/camera to glTF; Unreal FBX uses selected meshes only.
bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
 if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'LKN_THRESHOLD_V003.glb'),export_format='GLB',use_selection=True,export_apply=True)
bpy.ops.export_scene.fbx(filepath=str(out/'LKN_THRESHOLD_V003.fbx'),use_selection=True,object_types={'MESH'},apply_unit_scale=True,axis_forward='-Y',axis_up='Z',bake_anim=False,path_mode='AUTO')
# Extract actual evaluated Blender world-space geometry for the lightweight web player.
# Quantized values, split material colors; browser does not recreate the scene.
depsgraph=bpy.context.evaluated_depsgraph_get();verts=[];tris=0;meshes=0
for o in scene.objects:
 if o.type!='MESH':continue
 ev=o.evaluated_get(depsgraph);me=ev.to_mesh();me.calc_loop_triangles();mx=ev.matrix_world;normal_mx=mx.to_3x3().inverted().transposed()
 for tri in me.loop_triangles:
  m=me.materials[tri.material_index] if len(me.materials) else materials['wall']
  color=list(m.diffuse_color[:3]);em=float(m.get('lkn_emissive',0));normal=(normal_mx @ tri.normal).normalized()
  for vi in tri.vertices:
   co=mx @ me.vertices[vi].co;verts.extend([round(float(v),4) for v in (*co,*normal,*color,em)])
  tris+=1
 meshes+=1;ev.to_mesh_clear()
web={'schema':'lkn-threshold-v003/1','units':'m','scope':'promotional installation, not game canon','stride':10,'triangles':tris,'meshObjects':meshes,'bounds':{'xmin':-1.65,'xmax':1.65,'ymin':-4.4,'ymax':4.05},'spawn':{'x':0,'y':-4.03,'z':1.55,'yaw':0},'portal':{'x':0,'y':3.65,'radius':1.40},'vertices':verts}
(out/'threshold-geometry.json').write_text(json.dumps(web,separators=(',',':')))
# Render original and alternate lighting studies; preserve original source blend.
scene.render.filepath=str(out/'threshold-original.jpg');bpy.ops.render.render(write_still=True)
for o in scene.objects:
 if o.type=='LIGHT':
  if 'Portal' in o.name or 'TopPractical' in o.name:o.data.color=(.95,.15,.11)
  elif 'WarmSconce' in o.name:o.data.energy*=.52
for key in ['teal','amber']:
 p=materials[key].node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(.85,.12,.06,1) if key=='teal' else (.85,.3,.08,1)
scene.view_settings.exposure=-.05;scene.render.filepath=str(out/'threshold-mirror.jpg');bpy.ops.render.render(write_still=True)
print('LKN_THRESHOLD_QC',json.dumps({'triangles':tris,'meshObjects':meshes,'webBytes':(out/'threshold-geometry.json').stat().st_size,'blender':bpy.app.version_string}))

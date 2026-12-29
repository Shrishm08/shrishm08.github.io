import bpy, math, random
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path
here=Path(__file__).resolve().parent
project=here.parent
random.seed(24)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def mat(name, color, rough=.3, metal=0, coat=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat
    p.inputs['Coat Roughness'].default_value=.19
    return m
pink=mat('Blush vinyl',(.95,.38,.55),.21,0,.48)
light=mat('Bubblegum vinyl', (1,.53,.68),.23,0,.4)
seam=mat('Pink welt',(.63,.16,.32),.26,0,.3)
skin=mat('Warm molded caramel',(.52,.255,.14),.28,0,.28)
hair=mat('Espresso molded hair',(.028,.012,.018),.23,0,.42)
hair2=mat('Hair ridges',(.062,.025,.033),.25,0,.3)
ink=mat('Printed ink',(.018,.009,.018),.4)
lip=mat('Rose lip print',(.72,.12,.25),.28,0,.2)
shirt=mat('White cotton print base',(.91,.90,.88),.38,0,.12)
foil=[mat('Sequin '+str(i),c,.22,.68,.3) for i,c in enumerate([(.97,.49,.7),(.77,.23,.47),(1,.73,.8)])]
pants=mat('Plum molded trousers',(.18,.055,.13),.25,0,.35)
shoe=mat('Dark berry shoes',(.055,.019,.043),.22,.1,.4)
metal=mat('Brushed blush alloy',(.78,.38,.47),.26,.72,.3)
chrome=mat('Polished silver',(.8,.79,.83),.18,.85)
red=mat('Chilli red',(.72,.012,.03),.25,0,.4)
green=mat('Leaf green',(.05,.31,.13),.3)
yellow=mat('Sticker butter', (1,.74,.2),.32)
blue=mat('Sticker blue',(.18,.52,.68),.3)
white=mat('Cream print',(.97,.86,.75),.32)

def finish(o,m):
    o.data.materials.append(m)
    return o
def smooth(o):
    if o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def box(name,loc,dim,m,bevel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,m)
    if bevel:
        b=o.modifiers.new('Molded edges','BEVEL'); b.width=bevel; b.segments=6
        b=o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    return o
def ball(name,loc,scale,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale; finish(o,m); smooth(o); return o
def tube(name,pts,r,m,radii=None):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.resolution_u=20
    c.bevel_depth=r; c.bevel_resolution=4; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(p,co) in enumerate(zip(s.bezier_points,pts)):
        p.co=co; p.handle_left_type='AUTO'; p.handle_right_type='AUTO'
        if radii: p.radius=radii[i]
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); finish(o,m); return o
def cyl(name,loc,r,depth,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=depth,location=loc)
    o=bpy.context.object; o.name=name; finish(o,m); smooth(o)
    b=o.modifiers.new('Rounded molding','BEVEL'); b.width=.065; b.segments=4
    o.modifiers.new('Normals','WEIGHTED_NORMAL'); return o
def front_ring(name,loc,major,minor,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=48,minor_segments=12,location=loc,rotation=(pi/2,0,0))
    o=bpy.context.object; o.name=name; finish(o,m); smooth(o); return o

# Sculpted upholstery, each lobe is separately molded.
box('Sofa lower shell',(0,.05,.52),(5.25,2.0,.65),pink,.31)
for x in [-2.03,2.03]:
    for y in [-.65,.65]: cyl('Low sofa foot',(x,y,.2),.16,.2,seam)
for x in [-1.65,-.55,.55,1.65]:
    box('Inflated backrest',(x,.78,1.46),(1.13,.73,1.53),light,.35)
    box('Seat bubble',(x,-.08,.94),(1.13,1.65,.46),light,.22)
for x in [-2.43,2.43]:
    box('Puffy arm',(x,-.01,1.04),(.72,2.13,1.02),pink,.35)
    tube('Arm piping',[(x-.27,-.94,1.19),(x-.28,-.4,1.43),(x-.28,.4,1.43),(x-.27,.87,1.2)],.013,seam)
tube('Front welt',[(-2.25,-.96,.65),(-1.3,-.99,.65),(0,-.99,.65),(1.3,-.99,.65),(2.25,-.96,.65)],.018,seam)

# Seated minifigure with separate molded hips, legs and hands.
box('Hip hinge',(0,-.04,1.24),(.86,.48,.29),pants,.075)
for x in [-.235,.235]:
    box('Seated thigh',(x,-.43,1.26),(.42,.79,.32),pants,.08)
    ball('Knee hinge',(x,-.77,1.23),(.20,.19,.19),pants)
    box('Lower leg',(x,-.81,.94),(.40,.36,.56),pants,.07)
    box('Molded boot',(x,-.91,.68),(.43,.61,.25),shoe,.065)
# Tapered torso
verts=[(x,y,z) for z,w in [(1.37,.45),(2.18,.33)] for y in [-.235,.235] for x in [-w,w]]
faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
me=bpy.data.meshes.new('Torso mold'); me.from_pydata(verts,[],faces); me.update()
o=bpy.data.objects.new('Printed torso',me); bpy.context.collection.objects.link(o); finish(o,shirt)
b=o.modifiers.new('Soft mold','BEVEL'); b.width=.055; b.segments=5
o.modifiers.new('Normals','WEIGHTED_NORMAL')
# White tee with the supplied I heart Alpha Girls print
def print_text(body,loc,size,material,font=None):
    c=bpy.data.curves.new('T-shirt print','FONT'); c.body=body; c.size=size
    c.align_x='CENTER'; c.extrude=.0005
    if font: c.font=font
    o=bpy.data.objects.new('T-shirt print',c); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=(pi/2,0,0); finish(o,material)
fontpath=Path('C:/Windows/Fonts/georgiab.ttf')
font=bpy.data.fonts.load(str(fontpath)) if fontpath.exists() else None
print_text('I',(-.135,-.241,1.91),.24,ink,font)
print_text('ALPHA GIRLS',(0,-.241,1.79),.096,ink,font)
heart=[(0,-.244,1.92)]
for i in range(65):
    t=2*pi*i/64
    x=16*sin(t)**3
    z=13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)
    heart.append((.09+x*.006,-.244,2.025+z*.006))
me=bpy.data.meshes.new('Heart print'); me.from_pydata(heart,[],[tuple(range(1,len(heart)))]); me.update()
o=bpy.data.objects.new('Heart print',me); bpy.context.collection.objects.link(o); finish(o,red)
cyl('Neck peg',(0,0,2.22),.20,.20,skin)
cyl('Classic head',(0,0,2.67),.445,.79,skin)
cyl('Head stud',(0,0,3.08),.20,.13,skin)
# Face printing on cylindrical surface
for x in [-.175,.175]:
    ball('Eye print',(x,-.415,2.76),(.065,.025,.086),ink)
    ball('Eye glint',(x-.014,-.439,2.79),(.016,.009,.018),white)
    tube('Brow print',[(x-.088,-.411,2.89),(x,-.439,2.92),(x+.082,-.409,2.89)],.023,hair,[.65,1,.55])
    tube('Eyelash',[(x-.06,-.434,2.79),(x-.082,-.424,2.82)],.012,ink)
ball('Nose print',(0,-.447,2.65),(.045,.018,.035),skin)
front_ring('Tiny nose ring',(-.064,-.455,2.64),.039,.008,chrome)
tube('Lip print',[(-.104,-.422,2.53),(-.035,-.45,2.55),(0,-.452,2.54),(.04,-.448,2.55),(.101,-.42,2.53)],.024,lip,[.35,.85,.85,.85,.35])
tube('Lower lip',[(-.068,-.436,2.515),(0,-.45,2.502),(.068,-.436,2.515)],.018,lip,[.35,1,.35])
# Swept molded cap and thick wavy hair locks
ball('Hair cap',(0,.10,3.03),(.49,.43,.30),hair)
ball('Back hair',(0,.30,2.65),(.47,.26,.64),hair)
for side in [-1,1]:
    for j in range(5):
        y=-.20+j*.12
        x=side*(.34+j*.025)
        pts=[(side*(.04+j*.055),y+.03,3.23-j*.008),
             (x,y-.025,3.10-j*.012),
             (side*(.49+j*.018),y-.025,2.84),
             (side*(.43+j*.025),y+.06,2.59),
             (side*(.55+j*.025),y-.015,2.35),
             (side*(.45+j*.025),y+.065,2.12),
             (side*(.53+j*.025),y+.01,1.88),
             (side*(.48+j*.025),y+.045,1.69+j*.025)]
        tube('Molded wave',pts,.093,hair,[.65,1.1,1,1,.95,.85,.7,.12])
        if j<3:
            tube('Sculpted groove',[(a+side*.045,b-.056,c+.01) for a,b,c in pts],.009,hair2,[.3,.8,1,1,.9,.8,.6,.1])
for j in range(4):
    y=-.22+j*.11
    for side in [-1,1]:
        tube('Crown sculpt',[(side*.025,y,3.25),(side*.19,y-.025,3.24),
             (side*.36,y-.02,3.15),(side*.45,y,3.01)],.022,hair2,[.3,1,.8,.15])
for side in [-1,1]:
    ball('Shoulder joint',(side*.43,0,2.04),(.17,.18,.17),shirt)
    tube('Short sleeve',[(side*.43,0,2.06),(side*.52,-.10,1.96)],.155,shirt)
    tube('Arm mold',[(side*.52,-.10,1.96),(side*.55-.12,-.25,1.81),(side*.49-.25,-.52,1.76)],.12,skin,[1,1,.8])
    ball('Wrist peg',(side*.48-.25,-.54,1.76),(.11,.12,.11),skin)
    pts=[(side*.48-.25+.135*cos(a),-.63,1.75+.135*sin(a)) for a in [pi*.15,pi*.5,pi,pi*1.5,pi*1.85]]
    tube('C-shaped hand',pts,.054,skin)
# Laptop, outer lid facing the viewer
before_laptop=set(bpy.data.objects)
box('Laptop keyboard base',(0,-.77,1.73),(1.17,.72,.075),metal,.055)
lid=box('Laptop lid',(0,-1.11,2.10),(1.19,.075,.77),metal,.055)
lid.rotation_euler.x=math.radians(12)
# Sticker artwork on front of lid
def ly(z): return -1.11-(z-2.10)*math.tan(math.radians(12))-.05
tube('Chilli sticker',[(-.30,ly(2.16),2.16),(-.20,ly(2.15),2.15),(-.16,ly(2.05),2.05),(-.25,ly(1.98),1.98)],.047,red,[.35,1, .8,.08])
tube('Chilli stem',[(-.30,ly(2.16)-.006,2.16),(-.31,ly(2.21)-.006,2.21),(-.27,ly(2.23)-.006,2.23)],.015,green)
# Eternart uses the supplied pink-edged sculpture sticker.
sticker=mat('Eternart printed decal',(1,1,1),.35)
nodes=sticker.node_tree.nodes; links=sticker.node_tree.links
tex=nodes.new('ShaderNodeTexImage'); tex.image=bpy.data.images.load(str(here/'eternart-sticker.png'))
tex.image.pack()
p=nodes.get('Principled BSDF'); links.new(tex.outputs['Color'],p.inputs['Base Color'])
links.new(tex.outputs['Alpha'],p.inputs['Alpha'])
coords=[(.12,1.97),(.36,1.97),(.36,2.29),(.12,2.29)]
me=bpy.data.meshes.new('Decal plane')
me.from_pydata([(x,ly(z)-.025,z) for x,z in coords],[],[(0,1,2,3)]); me.update()
uv=me.uv_layers.new(name='UVMap')
for loop,co in zip(me.polygons[0].loop_indices,[(0,0),(1,0),(1,1),(0,1)]): uv.data[loop].uv=co
o=bpy.data.objects.new('Eternart decal',me); bpy.context.collection.objects.link(o); finish(o,sticker)
# Brijwasi is represented by a diamond-shaped silver-leaf kaju katli.
sweet=mat('Kaju katli',(.88,.57,.24),.38)
for x,z in [(-.015,1.94),(.06,1.94)]:
    pts=[(x, z+.055),(x+.054,z),(x,z-.05),(x-.054,z)]
    me=bpy.data.meshes.new('Sweet diamond')
    me.from_pydata([(a,ly(b)-.034,b) for a,b in pts],[],[(0,1,2,3)]); me.update()
    o=bpy.data.objects.new('Brijwasi mithai sticker',me); bpy.context.collection.objects.link(o); finish(o,sweet)
    tube('Silver leaf detail',[(x-.025,ly(z)-.04,z),(x,ly(z)-.04,z+.025),(x+.025,ly(z)-.04,z)],.007,chrome)
for obj in set(bpy.data.objects)-before_laptop:
    obj.location.x -= .48
    obj.location.z -= .06

scene=bpy.context.scene
def aim(o,p): o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(5.7,-10.5,5.7))
cam=bpy.context.object; aim(cam,(0,-.02,1.62)); scene.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=7.05
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
for name,x,z in [('chilli',-.20,2.10),('eternart',.24,2.13),('mithai',.02,1.94)]:
    p=world_to_camera_view(scene,cam,Vector((x-.48,ly(z)-.04,z-.06)))
    print('HOTSPOT',name,round(p.x*100,2),round((1-p.y)*100,2),flush=True)
def area(loc,power,size,color,target=(0,0,1.4),shape='DISK',size_y=None):
    bpy.ops.object.light_add(type='AREA',location=loc)
    o=bpy.context.object; o.data.energy=power; o.data.shape=shape; o.data.size=size; o.data.color=color
    if size_y: o.data.size_y=size_y
    aim(o,target)
area((-3.5,-5,7),650,4.5,(1,.88,.83))
area((4,-3,5),450,3,(.83,.89,1))
area((0,4,6),850,3.5,(1,.71,.78))
area((-4,1,3.5),250,2,(1,.94,.83),shape='RECTANGLE',size_y=4)
scene.world.color=(.28,.28,.28)
scene.render.engine='CYCLES'; scene.cycles.samples=32; scene.cycles.use_denoising=True
scene.render.resolution_x=1200; scene.render.resolution_y=900; scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG'; scene.render.image_settings.color_mode='RGBA'
scene.render.filepath=str(project/'public'/'toy-hero.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(project/'art'/'toy-scene.blend'))
bpy.ops.render.render(write_still=True)

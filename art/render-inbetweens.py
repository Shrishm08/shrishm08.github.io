import bpy, math, json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
root=Path(__file__).resolve().parent.parent
folder=root/'render-temp'
folder.mkdir(exist_ok=True)
scene=bpy.context.scene
cam=scene.camera
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.use_denoising=True
scene.render.resolution_x=960
scene.render.resolution_y=720
scene.render.resolution_percentage=100
center=Vector((0,-.02,1.62))
radius=math.hypot(5.7,10.5)
eyes=[o for o in scene.objects if o.name.startswith(('Eye print','Eye glint','Eyelash','Brow print'))]
original={o.name:o.location.copy() for o in eyes}
prints=[o for o in eyes if o.name.startswith('Eye print')]
frames=[]
def project(co):
    p=world_to_camera_view(scene,cam,Vector(co))
    return [round(p.x*100,3),round((1-p.y)*100,3)]
def bounds(lo,hi):
    pts=[project((x,y,z)) for x in (lo[0],hi[0]) for y in (lo[1],hi[1]) for z in (lo[2],hi[2])]
    return [min(p[0] for p in pts),min(p[1] for p in pts),max(p[0] for p in pts),max(p[1] for p in pts)]
for i in range(24):
    angle=-86.25+i*7.5
    a=math.radians(angle)
    cam.location=(radius*math.sin(a),-.02-radius*math.cos(a),5.7)
    cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
    for o in eyes:
        o.location=original[o.name].copy()
        o.location.x+=.018*math.sin(a)
        if o.name.startswith(('Brow print','Eyelash')):
            o.location.z+=.008*abs(math.sin(a))
    bpy.context.view_layer.update()
    eye_boxes=[]
    if abs(angle)<=45:
        for eye in prints:
            pts=[world_to_camera_view(scene,cam,eye.matrix_world @ Vector(c)) for c in eye.bound_box]
            eye_boxes.append([min(p.x for p in pts),1-max(p.y for p in pts),max(p.x for p in pts),1-min(p.y for p in pts)])
    frames.append({'position':{
        'head':bounds((-.42,-.43,2.33),(.42,.18,3.27)),
        'couch':bounds((-2.65,-1,.30),(2.65,1.12,2.20)),
        'chilli':project((-.68,-1.22,2.04)),
        'eternart':project((-.24,-1.22,2.07)),
        'mithai':project((-.46,-1.22,1.88)),
        'stickers':abs(angle)<68
    },'eyes':eye_boxes})
    scene.render.filepath=str(folder/f'{i:02}.png')
    bpy.ops.render.render(write_still=True)
(folder/'metadata.json').write_text(json.dumps(frames),encoding='utf8')

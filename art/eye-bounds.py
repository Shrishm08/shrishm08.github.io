import bpy, math, json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
scene=bpy.context.scene
cam=scene.camera
center=Vector((0,-.02,1.62))
radius=math.hypot(5.7,10.5)
eyes=[o for o in scene.objects if o.name.startswith('Eye print')]
frames=[]
for i in range(25):
    angle=-90+i*7.5
    a=math.radians(angle)
    cam.location=(radius*math.sin(a),-.02-radius*math.cos(a),5.7)
    cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.view_layer.update()
    bounds=[]
    if abs(angle)<=45:
        for eye in eyes:
            pts=[world_to_camera_view(scene,cam,eye.matrix_world @ Vector(c)) for c in eye.bound_box]
            bounds.append([min(p.x for p in pts),1-max(p.y for p in pts),max(p.x for p in pts),1-min(p.y for p in pts)])
    frames.append(bounds)
root=Path(__file__).resolve().parent.parent
(root/'public/orbit/eyes.json').write_text(json.dumps(frames),encoding='utf8')

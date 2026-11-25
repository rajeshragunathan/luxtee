import argparse
import math
import os
import sys

import bpy
from mathutils import Vector


COLORS = {
    "red": (0.9, 0.008, 0.016, 1),
    "black": (0.003, 0.003, 0.003, 1),
    "white": (0.86, 0.84, 0.79, 1),
    "navy": (0.018, 0.047, 0.105, 1),
    "maroon": (0.19, 0.012, 0.026, 1),
    "yellow": (0.72, 0.43, 0.025, 1),
}

def parse_args():
    if "--" not in sys.argv:
        return os.path.abspath("public")
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", default="public")
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :]).output_dir


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def set_input(node, name, value):
    socket = node.inputs.get(name)
    if socket is not None:
        socket.default_value = value


def make_fabric_material(color):
    material = bpy.data.materials.new("LuxTee | Cotton jersey")
    material.diffuse_color = color
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    shader = nodes.get("Principled BSDF")
    set_input(shader, "Base Color", color)
    set_input(shader, "Roughness", 0.82)
    set_input(shader, "Sheen Weight", 0.28)
    set_input(shader, "Sheen Roughness", 0.7)
    set_input(shader, "Subsurface Weight", 0.025)
    set_input(shader, "IOR", 1.46)

    coordinates = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeVectorMath")
    mapping.operation = "SCALE"
    mapping.inputs[3].default_value = 420.0
    links.new(coordinates.outputs["Generated"], mapping.inputs[0])

    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.4
    noise.inputs["Detail"].default_value = 2.0
    links.new(mapping.outputs["Vector"], noise.inputs["Vector"])

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.18
    bump.inputs["Distance"].default_value = 0.008
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return material


def make_stitch_material(color):
    material = bpy.data.materials.new("LuxTee | Tonal stitching")
    material.diffuse_color = color
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    set_input(shader, "Base Color", color)
    set_input(shader, "Roughness", 0.9)
    return material


def make_mesh_object(name, vertices, faces, material):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    return obj


def make_shirt(material):
    torso_rings = [
        (0.02, 0.43, 0.12),
        (0.06, 0.445, 0.13),
        (0.2, 0.46, 0.145),
        (0.5, 0.475, 0.155),
        (0.85, 0.47, 0.155),
        (1.12, 0.455, 0.145),
        (1.3, 0.43, 0.13),
        (1.38, 0.4, 0.12),
    ]
    radial_segments = 48
    vertices = []
    for height, width, depth in torso_rings:
        for segment in range(radial_segments):
            angle = 2 * math.pi * segment / radial_segments
            side_wave = 0.008 * math.sin(3 * angle + height * 2)
            vertices.append(
                (
                    (width + side_wave) * math.sin(angle),
                    -(depth + side_wave * 0.4) * math.cos(angle),
                    height,
                )
            )

    faces = []
    for ring in range(len(torso_rings) - 1):
        lower = ring * radial_segments
        upper = (ring + 1) * radial_segments
        for segment in range(radial_segments):
            next_segment = (segment + 1) % radial_segments
            faces.append(
                (
                    lower + segment,
                    lower + next_segment,
                    upper + next_segment,
                    upper + segment,
                )
            )

    inner_start = len(vertices)
    for segment in range(radial_segments):
        angle = 2 * math.pi * segment / radial_segments
        vertices.append(
            (0.18 * math.sin(angle), -0.075 * math.cos(angle), 1.38)
        )
    outer_start = (len(torso_rings) - 1) * radial_segments
    for segment in range(radial_segments):
        next_segment = (segment + 1) % radial_segments
        faces.append(
            (
                outer_start + segment,
                outer_start + next_segment,
                inner_start + next_segment,
                inner_start + segment,
            )
        )

    faces.append(tuple(reversed(range(radial_segments))))
    torso = make_mesh_object("Hero T-shirt | rounded body", vertices, faces, material)

    garments = [torso]
    for side in (-1, 1):
        start = Vector((side * 0.34, 0, 1.22))
        end = Vector((side * 0.87, 0, 0.82))
        axis = end - start
        across = Vector((-axis.z, 0, axis.x)).normalized()
        depth_axis = Vector((0, -1, 0))
        sleeve_rings = 12
        sleeve_segments = 32
        sleeve_vertices = []
        radii = [0.19, 0.185, 0.175, 0.16, 0.15]
        for ring in range(sleeve_rings):
            amount = ring / (sleeve_rings - 1)
            center = start.lerp(end, amount)
            radius_index = amount * (len(radii) - 1)
            lower_radius = int(radius_index)
            upper_radius = min(lower_radius + 1, len(radii) - 1)
            blend = radius_index - lower_radius
            radius = radii[lower_radius] * (1 - blend) + radii[upper_radius] * blend
            for segment in range(sleeve_segments):
                angle = 2 * math.pi * segment / sleeve_segments
                point = (
                    center
                    + across * (math.cos(angle) * radius)
                    + depth_axis * (math.sin(angle) * radius * 0.78)
                )
                sleeve_vertices.append(tuple(point))

        sleeve_faces = []
        for ring in range(sleeve_rings - 1):
            lower = ring * sleeve_segments
            upper = (ring + 1) * sleeve_segments
            for segment in range(sleeve_segments):
                next_segment = (segment + 1) % sleeve_segments
                sleeve_faces.append(
                    (
                        lower + segment,
                        lower + next_segment,
                        upper + next_segment,
                        upper + segment,
                    )
                )
        sleeve_faces.append(tuple(range(sleeve_segments)))
        sleeve_faces.append(
            tuple(
                reversed(
                    range(
                        (sleeve_rings - 1) * sleeve_segments,
                        sleeve_rings * sleeve_segments,
                    )
                )
            )
        )
        sleeve = make_mesh_object(
            f"{'Left' if side < 0 else 'Right'} sleeve",
            sleeve_vertices,
            sleeve_faces,
            material,
        )
        garments.append(sleeve)
    return garments


def make_beveled_curve(name, points, material, bevel_depth, cyclic=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 16
    curve.bevel_depth = bevel_depth
    curve.bevel_resolution = 3
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for spline_point, point in zip(spline.points, points):
        x, height, depth = point
        spline_point.co = (x, depth, height, 1)
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def make_stitching(material):
    hem = [
        (
            0.43 * math.sin(2 * math.pi * step / 64),
            0.045,
            -0.12 * math.cos(2 * math.pi * step / 64),
        )
        for step in range(64)
    ]
    hem_obj = make_beveled_curve(
        "Double-stitched bottom hem",
        hem,
        material,
        0.0025,
        cyclic=True,
    )
    stitches = [hem_obj]

    neck = [
        (
            0.18 * math.cos(2 * math.pi * step / 48),
            1.38 + 0.075 * math.sin(2 * math.pi * step / 48),
            -0.078 * math.sin(2 * math.pi * step / 48),
        )
        for step in range(48)
    ]
    stitches.append(
        make_beveled_curve(
            "Bound crew neckline",
            neck,
            material,
            0.012,
            cyclic=True,
        )
    )

    for side in (-1, 1):
        start = Vector((side * 0.34, 0, 1.22))
        end = Vector((side * 0.87, 0, 0.82))
        axis = end - start
        across = Vector((-axis.z, 0, axis.x)).normalized()
        depth_axis = Vector((0, -1, 0))
        cuff = []
        for step in range(32):
            angle = 2 * math.pi * step / 32
            point = (
                end
                + across * (math.cos(angle) * 0.15)
                + depth_axis * (math.sin(angle) * 0.15 * 0.78)
            )
            cuff.append((point.x, point.z, point.y))
        cuff_obj = make_beveled_curve(
            "Sleeve cuff stitching",
            cuff,
            material,
            0.0025,
            cyclic=True,
        )
        stitches.append(cuff_obj)
    return stitches


def make_hanger():
    wood = bpy.data.materials.new("Warm maple | hanger")
    wood.diffuse_color = (0.48, 0.27, 0.12, 1)
    wood.use_nodes = True
    wood_shader = wood.node_tree.nodes.get("Principled BSDF")
    set_input(wood_shader, "Base Color", wood.diffuse_color)
    set_input(wood_shader, "Roughness", 0.38)

    hanger = make_beveled_curve(
        "Solid maple hanger",
        [
            (-0.55, 1.36, -0.06),
            (-0.36, 1.48, -0.06),
            (0.0, 1.61, -0.06),
            (0.36, 1.48, -0.06),
            (0.55, 1.36, -0.06),
        ],
        wood,
        0.035,
    )
    hanger.name = "Wooden hanger"
    hanger.data.bevel_resolution = 5

    metal = bpy.data.materials.new("Brushed steel | hanger hook")
    metal.diffuse_color = (0.34, 0.33, 0.31, 1)
    metal.use_nodes = True
    metal_shader = metal.node_tree.nodes.get("Principled BSDF")
    set_input(metal_shader, "Base Color", metal.diffuse_color)
    set_input(metal_shader, "Metallic", 0.78)
    set_input(metal_shader, "Roughness", 0.25)
    hook = make_beveled_curve(
        "Brushed steel hanger hook",
        [
            (0.0, 1.61, -0.06),
            (0.0, 1.82, -0.06),
            (0.09, 1.93, -0.06),
            (0.11, 2.04, -0.06),
            (0.05, 2.11, -0.06),
            (-0.04, 2.09, -0.06),
        ],
        metal,
        0.012,
    )
    hook.name = "Steel hanger hook"
    return hanger, hook


def make_studio():
    wall_material = bpy.data.materials.new("Warm ivory studio")
    wall_material.diffuse_color = (0.78, 0.75, 0.68, 1)
    wall_material.use_nodes = True
    wall_shader = wall_material.node_tree.nodes.get("Principled BSDF")
    set_input(wall_shader, "Base Color", wall_material.diffuse_color)
    set_input(wall_shader, "Roughness", 0.95)

    profile = [(-20, 0), (1.25, 0)]
    radius = 0.9
    for step in range(1, 13):
        angle = -math.pi / 2 + (math.pi / 2) * step / 12
        profile.append(
            (1.25 + radius * math.cos(angle), radius + radius * math.sin(angle))
        )
    profile.append((1.25 + radius, 20))
    vertices = []
    for depth, height in profile:
        vertices.extend([(-20, depth, height), (20, depth, height)])
    faces = [
        (index * 2, index * 2 + 1, index * 2 + 3, index * 2 + 2)
        for index in range(len(profile) - 1)
    ]
    studio_mesh = bpy.data.meshes.new("Seamless cyclorama mesh")
    studio_mesh.from_pydata(vertices, [], faces)
    studio_mesh.materials.append(wall_material)
    studio_mesh.update()
    studio = bpy.data.objects.new("Matte ivory cyclorama", studio_mesh)
    bpy.context.collection.objects.link(studio)
    for polygon in studio_mesh.polygons:
        polygon.use_smooth = True

    def area_light(name, location, energy, size, color, target):
        light_data = bpy.data.lights.new(name, "AREA")
        light_data.energy = energy
        light_data.shape = "DISK"
        light_data.size = size
        light_data.color = color
        light = bpy.data.objects.new(name, light_data)
        bpy.context.collection.objects.link(light)
        light.location = location
        light.rotation_euler = (Vector(target) - light.location).to_track_quat(
            "-Z", "Y"
        ).to_euler()

    area_light(
        "Large softbox | key",
        (-3.5, -5.5, 3.8),
        210,
        4.2,
        (1.0, 0.9, 0.78),
        (0, 0.8, 0),
    )
    area_light(
        "Softbox | fill",
        (4.0, -3.0, 2.5),
        75,
        3.5,
        (0.83, 0.89, 1.0),
        (0, 0.9, 0),
    )
    area_light(
        "Softbox | rim",
        (0.0, 3.2, 2.5),
        145,
        3.0,
        (1.0, 0.82, 0.62),
        (0, 1.0, 0),
    )

    camera_data = bpy.data.cameras.new("Product studio camera")
    camera = bpy.data.objects.new("Product studio camera", camera_data)
    bpy.context.collection.objects.link(camera)
    camera.location = (2.45, -5.9, 2.65)
    target = Vector((0, 0, 1.35))
    camera.rotation_euler = (target - camera.location).to_track_quat(
        "-Z", "Y"
    ).to_euler()
    camera_data.lens = 72
    bpy.context.scene.camera = camera

    world = bpy.data.worlds.new("Neutral studio world")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (
        0.72,
        0.7,
        0.65,
        1,
    )
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.2
    bpy.context.scene.world = world


def configure_render():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 800
    scene.render.resolution_y = 1000
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 92
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.filepath = "//hero-tee"
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 8


def export_glb(output_dir, objects):
    for obj in bpy.context.selected_objects:
        obj.select_set(False)
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    glb_path = os.path.join(output_dir, "models", "mvp5", "hero-tee.glb")
    os.makedirs(os.path.dirname(glb_path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    return glb_path


def main():
    output_dir = os.path.abspath(parse_args())
    render_dir = os.path.join(output_dir, "images", "products", "mvp5")
    os.makedirs(render_dir, exist_ok=True)

    clear_scene()
    make_studio()
    hanger, hook = make_hanger()
    fabric = make_fabric_material(COLORS["red"])
    stitching = make_stitch_material((0.42, 0.012, 0.02, 1))
    shirt_objects = make_shirt(fabric)
    stitch_objects = make_stitching(stitching)
    configure_render()

    for color_name in ("red", "black", "white"):
        color_value = COLORS[color_name]
        fabric.diffuse_color = color_value
        shader = fabric.node_tree.nodes.get("Principled BSDF")
        set_input(shader, "Base Color", color_value)
        tonal_stitching = tuple(channel * 0.72 for channel in color_value[:3]) + (1,)
        stitching.diffuse_color = tonal_stitching
        set_input(
            stitching.node_tree.nodes.get("Principled BSDF"),
            "Base Color",
            tonal_stitching,
        )
        bpy.context.scene.render.filepath = os.path.join(
            render_dir,
            f"hero-tee-{color_name}.webp",
        )
        bpy.ops.render.render(write_still=True)

    fabric.diffuse_color = COLORS["red"]
    set_input(fabric.node_tree.nodes.get("Principled BSDF"), "Base Color", COLORS["red"])
    export_glb(output_dir, shirt_objects + stitch_objects + [hanger, hook])
    print(f"Rendered three color variants to {render_dir}")
    print(f"Exported GLB to {os.path.join(output_dir, 'models', 'mvp5', 'hero-tee.glb')}")


if __name__ == "__main__":
    main()

import * as THREE from "three";

export function createTShirtGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.38, -0.5);
  shape.lineTo(0.38, -0.5);
  shape.lineTo(0.38, 0.34);
  shape.lineTo(0.68, 0.55);
  shape.lineTo(0.53, 0.79);
  shape.lineTo(0.27, 0.66);
  shape.lineTo(0.2, 0.9);
  shape.lineTo(-0.2, 0.9);
  shape.lineTo(-0.27, 0.66);
  shape.lineTo(-0.53, 0.79);
  shape.lineTo(-0.68, 0.55);
  shape.lineTo(-0.38, 0.34);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    steps: 1,
  });
}

export function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) {
      return;
    }

    if (!geometries.has(object.geometry)) {
      geometries.add(object.geometry);
      object.geometry.dispose();
    }

    const meshMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of meshMaterials) {
      if (
        "map" in material &&
        material.map instanceof THREE.Texture &&
        !textures.has(material.map)
      ) {
        textures.add(material.map);
        material.map.dispose();
      }
      if (!materials.has(material)) {
        materials.add(material);
        material.dispose();
      }
    }
  });
}

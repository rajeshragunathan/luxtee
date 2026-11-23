import * as THREE from "three";

export function createTShirtGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.37, -0.5);
  shape.quadraticCurveTo(-0.4, -0.5, -0.4, -0.44);
  shape.lineTo(-0.4, 0.3);
  shape.quadraticCurveTo(-0.4, 0.34, -0.44, 0.36);
  shape.lineTo(-0.68, 0.53);
  shape.quadraticCurveTo(-0.72, 0.56, -0.69, 0.6);
  shape.lineTo(-0.54, 0.8);
  shape.quadraticCurveTo(-0.52, 0.83, -0.48, 0.81);
  shape.lineTo(-0.29, 0.69);
  shape.quadraticCurveTo(-0.27, 0.67, -0.25, 0.7);
  shape.lineTo(-0.2, 0.83);
  shape.quadraticCurveTo(-0.18, 0.64, 0, 0.64);
  shape.quadraticCurveTo(0.18, 0.64, 0.2, 0.83);
  shape.lineTo(0.25, 0.7);
  shape.quadraticCurveTo(0.27, 0.67, 0.29, 0.69);
  shape.lineTo(0.48, 0.81);
  shape.quadraticCurveTo(0.52, 0.83, 0.54, 0.8);
  shape.lineTo(0.69, 0.6);
  shape.quadraticCurveTo(0.72, 0.56, 0.68, 0.53);
  shape.lineTo(0.44, 0.36);
  shape.quadraticCurveTo(0.4, 0.34, 0.4, 0.3);
  shape.lineTo(0.4, -0.44);
  shape.quadraticCurveTo(0.4, -0.5, 0.37, -0.5);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.035,
    bevelThickness: 0.045,
    curveSegments: 8,
  });
  const sourcePositions = geometry.getAttribute("position");
  const sourceIndices = geometry.index?.array;
  const sourceIndexCount = sourceIndices?.length ?? sourcePositions.count;
  const sourceIndexAt = (index: number) => sourceIndices?.[index] ?? index;
  const vertices = Array.from(
    { length: sourcePositions.count },
    (_, index) =>
      new THREE.Vector3(
        sourcePositions.getX(index),
        sourcePositions.getY(index),
        sourcePositions.getZ(index),
      ),
  );
  const positions: number[] = [];
  const indices: number[] = [];
  const vertexIndices = new Map<string, number>();

  function addVertex(point: THREE.Vector3) {
    const heightFactor = Math.sin(
      Math.PI * THREE.MathUtils.clamp((point.y + 0.5) / 1.45, 0, 1),
    );
    const widthFactor = Math.sqrt(Math.max(0, 1 - (point.x / 0.74) ** 2));
    const surfaceFactor = heightFactor * widthFactor;
    const side = point.z > 0.16 ? 1 : point.z < 0.04 ? -1 : 0;
    const curvedDepth =
      side *
      (0.07 * surfaceFactor +
        Math.sin(point.y * 11 + point.x * 8) * 0.008 * surfaceFactor);
    const curvedPoint = new THREE.Vector3(
      point.x,
      point.y,
      point.z + curvedDepth,
    );
    const key = `${curvedPoint.x.toFixed(5)},${curvedPoint.y.toFixed(5)},${curvedPoint.z.toFixed(5)}`;
    const existingIndex = vertexIndices.get(key);
    if (existingIndex !== undefined) {
      return existingIndex;
    }

    const vertexIndex = positions.length / 3;
    positions.push(curvedPoint.x, curvedPoint.y, curvedPoint.z);
    vertexIndices.set(key, vertexIndex);
    return vertexIndex;
  }

  for (let offset = 0; offset < sourceIndexCount; offset += 3) {
    const triangle = [
      vertices[sourceIndexAt(offset)],
      vertices[sourceIndexAt(offset + 1)],
      vertices[sourceIndexAt(offset + 2)],
    ] as const;
    const normal = new THREE.Vector3()
      .subVectors(triangle[1], triangle[0])
      .cross(new THREE.Vector3().subVectors(triangle[2], triangle[0]))
      .normalize();
    const isFabricSurface = Math.abs(normal.z) > 0.9;
    let triangles: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [
      [triangle[0], triangle[1], triangle[2]],
    ];

    if (isFabricSurface) {
      for (let level = 0; level < 3; level += 1) {
        triangles = triangles.flatMap(([a, b, c]) => {
          const ab = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
          const bc = new THREE.Vector3().addVectors(b, c).multiplyScalar(0.5);
          const ca = new THREE.Vector3().addVectors(c, a).multiplyScalar(0.5);
          return [
            [a, ab, ca],
            [ab, b, bc],
            [ca, bc, c],
            [ab, bc, ca],
          ];
        });
      }
    }

    for (const [a, b, c] of triangles) {
      indices.push(
        addVertex(a),
        addVertex(b),
        addVertex(c),
      );
    }
  }

  const curvedGeometry = new THREE.BufferGeometry();
  curvedGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  curvedGeometry.setIndex(indices);
  curvedGeometry.computeVertexNormals();
  geometry.dispose();
  return curvedGeometry;
}

export function createWoodenHanger() {
  const hanger = new THREE.Group();
  const woodMaterial = new THREE.MeshStandardMaterial({
    color: "#b9854f",
    roughness: 0.72,
  });
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: "#77736d",
    metalness: 0.78,
    roughness: 0.32,
  });

  function addRod(
    start: THREE.Vector3,
    end: THREE.Vector3,
    radius: number,
    material: THREE.Material,
  ) {
    const direction = new THREE.Vector3().subVectors(end, start);
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
      material,
    );
    rod.position.copy(start).add(end).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    rod.castShadow = true;
    hanger.add(rod);
  }

  const shoulderY = 0.66;
  const centerY = 1.02;
  const depth = -0.08;
  const leftShoulder = new THREE.Vector3(-0.76, shoulderY, depth);
  const center = new THREE.Vector3(0, centerY, depth);
  const rightShoulder = new THREE.Vector3(0.76, shoulderY, depth);
  addRod(leftShoulder, center, 0.026, woodMaterial);
  addRod(center, rightShoulder, 0.026, woodMaterial);

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, centerY, depth),
    new THREE.Vector3(0, 1.16, depth),
    new THREE.Vector3(0.1, 1.24, depth),
    new THREE.Vector3(0.1, 1.34, depth),
    new THREE.Vector3(0.02, 1.37, depth),
  ]);
  const hook = new THREE.Mesh(
    new THREE.TubeGeometry(hookCurve, 24, 0.012, 8, false),
    metalMaterial,
  );
  hanger.add(hook);
  return hanger;
}

export function createTShirtNeckSeam(color: string) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.83, 0.33),
    new THREE.Vector3(-0.17, 0.71, 0.33),
    new THREE.Vector3(-0.1, 0.64, 0.33),
    new THREE.Vector3(0, 0.62, 0.33),
    new THREE.Vector3(0.1, 0.64, 0.33),
    new THREE.Vector3(0.17, 0.71, 0.33),
    new THREE.Vector3(0.2, 0.83, 0.33),
  ]);
  const seam = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 32, 0.009, 6, false),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(color).multiplyScalar(0.72),
      roughness: 0.92,
    }),
  );
  seam.castShadow = true;
  return seam;
}

export function createFabricTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.fillStyle = "#f4f2ec";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < 900; index += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const alpha = Math.random() * 0.035;
    context.fillStyle = `rgba(70, 65, 58, ${alpha})`;
    context.fillRect(x, y, 1, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 4;
  return texture;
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

import * as THREE from "three";
import type { Product } from "@/types/product";

export const RACK_RAIL_RADIUS = 0.055;
const HANGER_WIRE_RADIUS = 0.009;
const HANGER_WOOD_TOP_INSET = 0.045;
const HANGER_SHOULDER_OVERLAP = 0.13;

export type HangerTemplate = {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshBasicMaterial;
  aspectRatio: number;
  stemGeometry: THREE.BufferGeometry;
  hookGeometry: THREE.BufferGeometry;
  metalMaterial: THREE.MeshStandardMaterial;
};

export type GarmentPlacement = {
  product: Product;
  position: THREE.Vector3;
  rotationY: number;
  photoHeight: number;
};

export type GarmentPhotoTexture = {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
  alphaMask: Uint8Array;
  maskWidth: number;
  maskHeight: number;
};

export async function loadHangerTemplate(): Promise<HangerTemplate> {
  const texture = await new THREE.TextureLoader().loadAsync(
    "/images/hangers/wood-hanger-reference.png",
  );
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const aspectRatio = texture.image.width / texture.image.height;
  const hookRadius = RACK_RAIL_RADIUS + HANGER_WIRE_RADIUS;
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -hookRadius, 0),
    new THREE.Vector3(0, -hookRadius * 0.68, hookRadius * 0.68),
    new THREE.Vector3(0, 0, hookRadius),
    new THREE.Vector3(0, hookRadius * 0.68, hookRadius * 0.68),
    new THREE.Vector3(0, hookRadius, 0),
    new THREE.Vector3(0, hookRadius * 0.68, -hookRadius * 0.68),
    new THREE.Vector3(0, 0, -hookRadius),
    new THREE.Vector3(0, -hookRadius * 0.45, -hookRadius * 0.89),
  ]);

  return {
    geometry: new THREE.PlaneGeometry(1, 1 / aspectRatio),
    material: new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    aspectRatio,
    stemGeometry: new THREE.CylinderGeometry(
      HANGER_WIRE_RADIUS,
      HANGER_WIRE_RADIUS,
      1,
      8,
    ),
    hookGeometry: new THREE.TubeGeometry(
      hookCurve,
      24,
      HANGER_WIRE_RADIUS,
      8,
      false,
    ),
    metalMaterial: new THREE.MeshStandardMaterial({
      color: "#888985",
      metalness: 0.65,
      roughness: 0.32,
    }),
  };
}

function getProductMatrix(placement: GarmentPlacement) {
  return new THREE.Matrix4().compose(
    placement.position,
    new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      placement.rotationY,
    ),
    new THREE.Vector3(1, 1, 1),
  );
}

export function createHangerInstances(
  placements: GarmentPlacement[],
  template: HangerTemplate,
  railHeight: number,
) {
  const hookRadius = RACK_RAIL_RADIUS + HANGER_WIRE_RADIUS;
  const woodHangers = [1, -1].map((side) => {
    const mesh = new THREE.InstancedMesh(
      template.geometry,
      template.material,
      placements.length,
    );

    placements.forEach((placement, index) => {
      const photoWidth = placement.photoHeight * (1122 / 1402);
      const hangerWidth = photoWidth * 0.8;
      const hangerHeight = hangerWidth / template.aspectRatio;
      const hangerBottomY =
        placement.photoHeight / 2 -
        placement.photoHeight * HANGER_SHOULDER_OVERLAP;
      const hangerPosition = new THREE.Matrix4().makeTranslation(
        0,
        hangerBottomY + hangerHeight / 2,
        side * placement.photoHeight * 0.01,
      );
      const hangerScale = new THREE.Matrix4().makeScale(
        hangerWidth,
        hangerWidth,
        1,
      );
      const matrix = getProductMatrix(placement)
        .multiply(hangerPosition)
        .multiply(hangerScale);
      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    return mesh;
  });

  const stems = new THREE.InstancedMesh(
    template.stemGeometry,
    template.metalMaterial,
    placements.length,
  );
  const hooks = new THREE.InstancedMesh(
    template.hookGeometry,
    template.metalMaterial,
    placements.length,
  );

  placements.forEach((placement, index) => {
    const photoWidth = placement.photoHeight * (1122 / 1402);
    const hangerWidth = photoWidth * 0.8;
    const hangerHeight = hangerWidth / template.aspectRatio;
    const hangerBottomY =
      placement.photoHeight / 2 -
      placement.photoHeight * HANGER_SHOULDER_OVERLAP;
    const woodTopY =
      hangerBottomY + hangerHeight * (1 - HANGER_WOOD_TOP_INSET);
    const railLocalY = railHeight - placement.position.y;
    const hookStemLength = railLocalY - hookRadius - woodTopY;
    const transform = getProductMatrix(placement);
    const stemMatrix = new THREE.Matrix4()
      .makeTranslation(0, woodTopY + hookStemLength / 2, 0)
      .multiply(new THREE.Matrix4().makeScale(1, hookStemLength, 1));
    const hookMatrix = new THREE.Matrix4().makeTranslation(0, railLocalY, 0);
    stems.setMatrixAt(index, transform.clone().multiply(stemMatrix));
    hooks.setMatrixAt(index, transform.clone().multiply(hookMatrix));
  });

  stems.instanceMatrix.needsUpdate = true;
  stems.computeBoundingSphere();
  hooks.instanceMatrix.needsUpdate = true;
  hooks.computeBoundingSphere();
  return [...woodHangers, stems, hooks];
}

export function loadGarmentPhotoTexture(
  source: string,
): Promise<GarmentPhotoTexture> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const maxDimension = 512;
      const scale = Math.min(
        1,
        maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error(`Could not prepare garment photo: ${source}`));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const maskScale = 128 / Math.max(canvas.width, canvas.height);
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = Math.max(1, Math.round(canvas.width * maskScale));
      maskCanvas.height = Math.max(1, Math.round(canvas.height * maskScale));
      const maskContext = maskCanvas.getContext("2d", {
        willReadFrequently: true,
      });
      if (!maskContext) {
        texture.dispose();
        reject(new Error(`Could not prepare garment shape: ${source}`));
        return;
      }
      maskContext.drawImage(image, 0, 0, maskCanvas.width, maskCanvas.height);
      const pixels = maskContext.getImageData(
        0,
        0,
        maskCanvas.width,
        maskCanvas.height,
      ).data;
      const alphaMask = new Uint8Array(maskCanvas.width * maskCanvas.height);
      for (let index = 0; index < alphaMask.length; index += 1) {
        alphaMask[index] = pixels[index * 4 + 3];
      }
      resolve({
        texture,
        width: canvas.width,
        height: canvas.height,
        alphaMask,
        maskWidth: maskCanvas.width,
        maskHeight: maskCanvas.height,
      });
    };
    image.onerror = () => reject(new Error(`Could not load garment photo: ${source}`));
    image.src = source;
  });
}

export function createGarmentPhotoMesh(
  photo: GarmentPhotoTexture,
  photoHeight: number,
  side: -1 | 1,
) {
  const width = photoHeight * (photo.width / photo.height);
  const geometry = new THREE.PlaneGeometry(width, photoHeight, 48, 60);
  const positions = geometry.getAttribute("position");
  const distances = new Float32Array(photo.alphaMask.length);
  let maxDistance = 0;
  const diagonal = Math.SQRT2;

  for (let index = 0; index < photo.alphaMask.length; index += 1) {
    distances[index] = photo.alphaMask[index] < 24 ? 0 : Number.MAX_SAFE_INTEGER;
  }
  for (let y = 0; y < photo.maskHeight; y += 1) {
    for (let x = 0; x < photo.maskWidth; x += 1) {
      const index = y * photo.maskWidth + x;
      let distance = distances[index];
      if (x > 0) {
        distance = Math.min(distance, distances[index - 1] + 1);
      }
      if (y > 0) {
        distance = Math.min(
          distance,
          distances[index - photo.maskWidth] + 1,
        );
      }
      if (x > 0 && y > 0) {
        distance = Math.min(
          distance,
          distances[index - photo.maskWidth - 1] + diagonal,
        );
      }
      if (x < photo.maskWidth - 1 && y > 0) {
        distance = Math.min(
          distance,
          distances[index - photo.maskWidth + 1] + diagonal,
        );
      }
      distances[index] = distance;
    }
  }
  for (let y = photo.maskHeight - 1; y >= 0; y -= 1) {
    for (let x = photo.maskWidth - 1; x >= 0; x -= 1) {
      const index = y * photo.maskWidth + x;
      let distance = distances[index];
      if (x < photo.maskWidth - 1) {
        distance = Math.min(distance, distances[index + 1] + 1);
      }
      if (y < photo.maskHeight - 1) {
        distance = Math.min(
          distance,
          distances[index + photo.maskWidth] + 1,
        );
      }
      if (x < photo.maskWidth - 1 && y < photo.maskHeight - 1) {
        distance = Math.min(
          distance,
          distances[index + photo.maskWidth + 1] + diagonal,
        );
      }
      if (x > 0 && y < photo.maskHeight - 1) {
        distance = Math.min(
          distance,
          distances[index + photo.maskWidth - 1] + diagonal,
        );
      }
      distances[index] = distance;
      maxDistance = Math.max(maxDistance, distance);
    }
  }

  for (let index = 0; index < positions.count; index += 1) {
    const u = THREE.MathUtils.clamp(
      (positions.getX(index) / width + 0.5) * (photo.maskWidth - 1),
      0,
      photo.maskWidth - 1,
    );
    const v = THREE.MathUtils.clamp(
      (0.5 - positions.getY(index) / photoHeight) * (photo.maskHeight - 1),
      0,
      photo.maskHeight - 1,
    );
    const x0 = Math.floor(u);
    const y0 = Math.floor(v);
    const x1 = Math.min(x0 + 1, photo.maskWidth - 1);
    const y1 = Math.min(y0 + 1, photo.maskHeight - 1);
    const top = THREE.MathUtils.lerp(
      distances[y0 * photo.maskWidth + x0],
      distances[y0 * photo.maskWidth + x1],
      u - x0,
    );
    const bottom = THREE.MathUtils.lerp(
      distances[y1 * photo.maskWidth + x0],
      distances[y1 * photo.maskWidth + x1],
      u - x0,
    );
    const edgeDistance = THREE.MathUtils.lerp(top, bottom, v - y0);
    const roundedProfile = Math.sin(
      (Math.min(edgeDistance / Math.max(maxDistance, 1), 1) * Math.PI) / 2,
    );
    positions.setZ(index, side * photoHeight * 0.12 * roundedProfile);
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    map: photo.texture,
    color: "#ffffff",
    alphaTest: 0.08,
    transparent: true,
    depthWrite: true,
    roughness: 0.94,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = side * 0.008;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.garmentPhoto = true;
  return mesh;
}

export function disposeHangerTemplate(template: HangerTemplate) {
  template.geometry.dispose();
  template.stemGeometry.dispose();
  template.hookGeometry.dispose();
  template.material.map?.dispose();
  template.material.dispose();
  template.metalMaterial.dispose();
}

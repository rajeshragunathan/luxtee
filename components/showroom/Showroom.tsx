"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  RotateCw,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { formatPrice } from "@/lib/format-price";
import { getProductShowcaseColor } from "@/components/products/product-colors";
import { disposeScene } from "@/components/three/scene-utils";
import {
  createHangerInstances,
  createGarmentPhotoMesh,
  disposeHangerTemplate,
  loadGarmentPhotoTexture,
  loadHangerTemplate,
  RACK_RAIL_RADIUS,
  type GarmentPlacement,
  type HangerTemplate,
} from "@/components/three/garment-models";
import type { Product } from "@/types/product";

type WalkableStoreProps = {
  products: Product[];
};

type MoveKey = "w" | "a" | "s" | "d" | "q" | "e";

const rackAssignments = [
  { title: "COLLARED POLOS · 1", category: "Collared Polos", start: 0, end: 9, x: -8 },
  { title: "COLLARED POLOS · 2", category: "Collared Polos", start: 9, end: 18, x: -6 },
  { title: "ROUND-NECK TEES", category: "Round-Neck Tees", start: 0, end: 6, x: -4 },
  { title: "HIGH-NECK TRACK TOPS", category: "High-Neck Track Tops", start: 0, end: 9, x: -2 },
  { title: "HIGH-NECK POCKET TOPS", category: "High-Neck Pocket Tops", start: 0, end: 9, x: 2 },
  { title: "HOODIES", category: "Hoodies", start: 0, end: 9, x: 4 },
  { title: "SPORTS JERSEYS", category: "Sports Jerseys", start: 0, end: 9, x: 6 },
  { title: "TRAINING LAYERS", category: "Training Layers", start: 0, end: 6, x: 8 },
] as const;

const rackRailHeight = 2.35;

function getGarmentPlacements(products: Product[]): GarmentPlacement[] {
  return rackAssignments.flatMap((assignment) => {
    const assignedProducts = products
      .filter((product) => product.category === assignment.category)
      .slice(assignment.start, assignment.end);
    const count = assignedProducts.length;
    const spreadStep = Math.min(1.25, 8.5 / Math.max(count - 1, 1));
    const photoHeight = count > 6 ? 1 : 1.25;
    const garmentLift = photoHeight < 1.25 ? 0.05 : 0;
    const rotationY = assignment.x < 0 ? Math.PI / 2 : -Math.PI / 2;

    return assignedProducts.map((product, index) => ({
      product,
      position: new THREE.Vector3(
        assignment.x,
        1.4 + garmentLift,
        (index - (count - 1) / 2) * spreadStep,
      ),
      rotationY,
      photoHeight,
    }));
  });
}

function addBox(
  scene: THREE.Scene,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    material,
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addCylinderBetween(
  scene: THREE.Scene,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, direction.length(), 10),
    material,
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function createSignTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.fillStyle = "#252321";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#f3eee6";
  context.font = "600 68px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  let seed = 1647;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const plankColors = ["#b89a76", "#c6a981", "#ad8d65", "#d0b18a"];

  for (let row = 0; row < 8; row += 1) {
    const y = row * 64;
    let x = row % 2 === 0 ? -120 : -250;

    while (x < canvas.width) {
      const length = 190 + random() * 130;
      context.fillStyle = plankColors[Math.floor(random() * plankColors.length)];
      context.fillRect(x, y + 1, length, 62);

      context.strokeStyle = "rgba(54, 35, 22, 0.28)";
      context.lineWidth = 1;
      context.strokeRect(x, y + 1, length, 62);

      for (let grain = 0; grain < 12; grain += 1) {
        const grainY = y + 6 + random() * 52;
        const startX = x + random() * length;
        context.beginPath();
        context.strokeStyle = `rgba(65, 42, 27, ${0.04 + random() * 0.1})`;
        context.lineWidth = 0.5 + random();
        context.moveTo(startX, grainY);
        context.bezierCurveTo(
          startX + 24,
          grainY - 3 + random() * 6,
          startX + 56,
          grainY - 3 + random() * 6,
          startX + 88,
          grainY - 2 + random() * 4,
        );
        context.stroke();
      }

      if (random() > 0.7) {
        context.beginPath();
        context.ellipse(
          x + length * 0.55,
          y + 32,
          9 + random() * 5,
          2 + random() * 2,
          0,
          0,
          Math.PI * 2,
        );
        context.strokeStyle = "rgba(60, 39, 25, 0.22)";
        context.lineWidth = 1;
        context.stroke();
      }

      x += length;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = 4;
  return texture;
}

function createPlasterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  let seed = 9271;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  context.fillStyle = "#e7e2d9";
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let patch = 0; patch < 44; patch += 1) {
    context.beginPath();
    context.ellipse(
      random() * canvas.width,
      random() * canvas.height,
      24 + random() * 68,
      14 + random() * 48,
      random() * Math.PI,
      0,
      Math.PI * 2,
    );
    context.fillStyle =
      random() > 0.5
        ? "rgba(255, 252, 246, 0.18)"
        : "rgba(134, 116, 92, 0.045)";
    context.fill();
  }

  for (let mark = 0; mark < 3600; mark += 1) {
    context.fillStyle =
      random() > 0.5
        ? "rgba(255, 252, 246, 0.14)"
        : "rgba(105, 88, 67, 0.06)";
    context.fillRect(
      random() * canvas.width,
      random() * canvas.height,
      1 + random() * 2,
      1 + random() * 2,
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.anisotropy = 4;
  return texture;
}

function addPottedPlant(
  scene: THREE.Scene,
  position: [number, number, number],
) {
  const [x, , z] = position;
  const planterMaterial = new THREE.MeshStandardMaterial({
    color: "#b9a993",
    roughness: 0.82,
  });
  const stemMaterial = new THREE.MeshStandardMaterial({
    color: "#6d563e",
    roughness: 0.9,
  });
  const leafMaterials = [
    new THREE.MeshStandardMaterial({ color: "#60745b", roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: "#77866a", roughness: 0.9 }),
  ];

  const planter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.55, 20),
    planterMaterial,
  );
  planter.position.set(x, 0.3, z);
  scene.add(planter);

  addCylinderBetween(
    scene,
    new THREE.Vector3(x, 0.55, z),
    new THREE.Vector3(x, 1.55, z),
    0.035,
    stemMaterial,
  );

  const leafGeometry = new THREE.SphereGeometry(0.2, 12, 8);
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      leafGeometry,
      leafMaterials[index % leafMaterials.length],
    );
    leaf.position.set(
      x + Math.cos(angle) * 0.18,
      1.35 + (index % 2) * 0.18,
      z + Math.sin(angle) * 0.18,
    );
    leaf.scale.set(0.65, 1.6, 0.72);
    leaf.rotation.set(Math.sin(angle) * 0.42, angle, Math.cos(angle) * 0.42);
    leaf.castShadow = true;
    scene.add(leaf);
  }
}

function addDisplayDecor(scene: THREE.Scene) {
  const bookMaterials = [
    new THREE.MeshStandardMaterial({ color: "#e5ded2", roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: "#9b8064", roughness: 0.84 }),
  ];
  const ceramicMaterial = new THREE.MeshStandardMaterial({
    color: "#dfd7c9",
    roughness: 0.38,
  });

  const lowerBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.08, 0.48),
    bookMaterials[0],
  );
  lowerBook.position.set(1.25, 0.89, -0.65);
  lowerBook.castShadow = true;
  scene.add(lowerBook);

  const upperBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.07, 0.42),
    bookMaterials[1],
  );
  upperBook.position.set(1.2, 0.965, -0.65);
  upperBook.castShadow = true;
  scene.add(upperBook);

  const vase = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 18, 12),
    ceramicMaterial,
  );
  vase.position.set(-1.28, 1.04, -0.65);
  vase.scale.set(0.9, 1.16, 0.9);
  vase.castShadow = true;
  scene.add(vase);

  const vaseNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.12, 0.18, 18),
    ceramicMaterial,
  );
  vaseNeck.position.set(-1.28, 1.24, -0.65);
  vaseNeck.castShadow = true;
  scene.add(vaseNeck);
}

function addSign(
  scene: THREE.Scene,
  text: string,
  position: [number, number, number],
  rotationY = 0,
) {
  const texture = createSignTexture(text);
  if (!texture) {
    return;
  }

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.62),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
  sign.position.set(...position);
  sign.rotation.y = rotationY;
  scene.add(sign);
}

function buildStoreScene(scene: THREE.Scene) {
  const woodTexture = createWoodTexture();
  const plasterTexture = createPlasterTexture();

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: woodTexture ? "#ffffff" : "#9e7653",
    map: woodTexture ?? undefined,
    roughness: 0.64,
  });
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: plasterTexture ? "#ffffff" : "#d9d0c2",
    map: plasterTexture ?? undefined,
    roughness: 0.95,
  });
  const ceilingMaterial = new THREE.MeshBasicMaterial({ color: "#f7f6f2" });
  const ceilingFeatureMaterial = new THREE.MeshStandardMaterial({
    color: "#d8c8ad",
    roughness: 0.9,
  });
  const ceilingWoodTrimMaterial = new THREE.MeshStandardMaterial({
    color: "#856b4e",
    roughness: 0.78,
  });
  const rackMaterial = new THREE.MeshStandardMaterial({
    color: "#282727",
    metalness: 0.55,
    roughness: 0.38,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  const forecourt = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 8),
    new THREE.MeshStandardMaterial({ color: "#c9c4ba", roughness: 0.92 }),
  );
  forecourt.rotation.x = -Math.PI / 2;
  forecourt.position.set(0, -0.035, 13.95);
  forecourt.receiveShadow = true;
  scene.add(forecourt);

  addBox(scene, [20, 6, 0.25], [0, 3, -10], wallMaterial);
  addBox(scene, [0.25, 6, 20], [-10, 3, 0], wallMaterial);
  addBox(scene, [0.25, 6, 3.5], [10, 3, -8.25], wallMaterial);
  addBox(scene, [0.25, 6, 6.5], [10, 3, 6.75], wallMaterial);

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: "#dce9e8",
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const window = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 5.7),
    glassMaterial,
  );
  window.position.set(9.84, 2.95, -1.5);
  window.rotation.y = Math.PI / 2;
  scene.add(window);

  const windowFrameMaterial = new THREE.MeshStandardMaterial({
    color: "#403b34",
    metalness: 0.46,
    roughness: 0.48,
  });

  for (const x of [-6.2, 6.2]) {
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.55, 5.68),
      glassMaterial,
    );
    pane.position.set(x, 2.95, 9.84);
    scene.add(pane);
  }
  for (const x of [-9.96, -6.2, -2.42, 2.42, 6.2, 9.96]) {
    addBox(scene, [0.08, 5.78, 0.1], [x, 2.9, 9.82], windowFrameMaterial);
  }
  addBox(scene, [20, 0.12, 0.12], [0, 5.82, 9.82], windowFrameMaterial);
  addBox(scene, [20, 0.12, 0.12], [0, 0.08, 9.82], windowFrameMaterial);
  addBox(scene, [4.84, 0.1, 0.12], [0, 3.25, 9.82], windowFrameMaterial);

  const doorHandleMaterial = new THREE.MeshStandardMaterial({
    color: "#b69b70",
    metalness: 0.72,
    roughness: 0.3,
  });
  for (const x of [-1.65, 1.65]) {
    const doorPane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 3.1),
      glassMaterial,
    );
    doorPane.position.set(x, 1.62, 9.76);
    scene.add(doorPane);

    for (const edge of [-0.58, 0.58]) {
      addBox(
        scene,
        [0.035, 3.1, 0.045],
        [x + edge, 1.62, 9.72],
        windowFrameMaterial,
      );
    }
    addBox(scene, [1.2, 0.035, 0.045], [x, 0.08, 9.72], windowFrameMaterial);
    addBox(scene, [1.2, 0.035, 0.045], [x, 3.16, 9.72], windowFrameMaterial);
    const handleX = x < 0 ? x + 0.47 : x - 0.47;
    addBox(scene, [0.035, 0.58, 0.05], [handleX, 1.62, 9.68], doorHandleMaterial);
  }

  for (const z of [-6.5, -1.5, 3.5]) {
    addBox(scene, [0.1, 5.7, 0.08], [9.78, 2.95, z], windowFrameMaterial);
  }
  for (const y of [0.12, 5.78]) {
    addBox(scene, [0.1, 0.1, 10], [9.78, y, -1.5], windowFrameMaterial);
  }

  const skirtingMaterial = new THREE.MeshStandardMaterial({
    color: "#8b6545",
    roughness: 0.78,
  });
  addBox(scene, [20, 0.2, 0.12], [0, 0.13, -9.82], skirtingMaterial);
  addBox(scene, [0.12, 0.2, 20], [-9.82, 0.13, 0], skirtingMaterial);
  addBox(scene, [0.12, 0.2, 3.5], [9.82, 0.13, -8.25], skirtingMaterial);
  addBox(scene, [0.12, 0.2, 6.5], [9.82, 0.13, 6.75], skirtingMaterial);

  addBox(scene, [20, 0.12, 20], [0, 5.94, 0], ceilingMaterial);

  for (const x of [-9.62, 9.62]) {
    addBox(scene, [0.76, 0.44, 20], [x, 5.7, 0], ceilingFeatureMaterial);
    addBox(scene, [0.08, 0.05, 20], [x - Math.sign(x) * 0.48, 5.48, 0], ceilingWoodTrimMaterial);
  }
  for (const z of [-9.62, 9.62]) {
    addBox(scene, [20, 0.44, 0.76], [0, 5.7, z], ceilingFeatureMaterial);
    addBox(scene, [20, 0.05, 0.08], [0, 5.48, z - Math.sign(z) * 0.48], ceilingWoodTrimMaterial);
  }

  const coveLightMaterial = new THREE.MeshBasicMaterial({ color: "#ffe0b5" });
  for (const x of [-9.12, 9.12]) {
    addBox(scene, [0.025, 0.025, 17], [x, 5.5, 0], coveLightMaterial);
  }
  for (const z of [-9.12, 9.12]) {
    addBox(scene, [17, 0.025, 0.025], [0, 5.5, z], coveLightMaterial);
  }

  const slatMaterial = new THREE.MeshStandardMaterial({
    color: "#b89a76",
    roughness: 0.9,
  });
  for (let x = -8.7; x <= 8.7; x += 0.65) {
    addBox(scene, [0.035, 4.8, 0.035], [x, 3, -9.83], slatMaterial);
  }

  const trackMaterial = new THREE.MeshStandardMaterial({
    color: "#36312b",
    metalness: 0.55,
    roughness: 0.42,
  });
  addBox(scene, [13, 0.05, 0.07], [0, 5.72, -1.5], trackMaterial);

  const fixtureMaterial = new THREE.MeshStandardMaterial({
    color: "#e6dfd2",
    roughness: 0.52,
    metalness: 0.18,
  });
  const diffuserMaterial = new THREE.MeshBasicMaterial({ color: "#fff0d4" });
  for (const x of [-6, -2, 2, 6]) {
    const light = new THREE.SpotLight(
      "#ffe4bd",
      55,
      14,
      Math.PI / 5,
      0.72,
      2,
    );
    light.position.set(x, 5.48, -1.5);
    light.target.position.set(x, 0.8, -1.5);
    scene.add(light);
    scene.add(light.target);

    const fixture = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.17, 0.12, 16),
      fixtureMaterial,
    );
    fixture.position.set(x, 5.59, -1.5);
    scene.add(fixture);

    const diffuser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.015, 16),
      diffuserMaterial,
    );
    diffuser.position.set(x, 5.52, -1.5);
    scene.add(diffuser);
  }

  const tableMaterial = new THREE.MeshStandardMaterial({
    color: "#b5a48c",
    roughness: 0.58,
  });
  addBox(scene, [3.8, 0.72, 1.35], [0, 0.38, -6.45], tableMaterial);
  addBox(scene, [4, 0.1, 1.5], [0, 0.79, -6.45], rackMaterial);
  addDisplayDecor(scene);
  addPottedPlant(scene, [8.7, 0, -8.35]);
  addSign(scene, "LUXTEE", [0, 2.35, -9.72]);

  function addProductRail(assignment: (typeof rackAssignments)[number]) {
    const railX = assignment.x;
    const railStart = new THREE.Vector3(railX, rackRailHeight, -4.8);
    const railEnd = new THREE.Vector3(railX, rackRailHeight, 4.8);

    addCylinderBetween(scene, railStart, railEnd, RACK_RAIL_RADIUS, rackMaterial);

    for (const z of [-4.8, 4.8]) {
      addCylinderBetween(
        scene,
        new THREE.Vector3(railX, 0.08, z),
        new THREE.Vector3(railX, rackRailHeight, z),
        0.06,
        rackMaterial,
      );
      addBox(scene, [0.42, 0.09, 0.42], [railX, 0.06, z], rackMaterial);
    }

    addSign(scene, assignment.title, [railX, 3.45, -4.5]);
  }

  rackAssignments.forEach(addProductRail);
}

export default function Showroom({ products }: WalkableStoreProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const movementKeysRef = useRef(new Set<string>());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handleMobileMove = useCallback((key: MoveKey, pressed: boolean) => {
    if (pressed) {
      movementKeysRef.current.add(key);
    } else {
      movementKeysRef.current.delete(key);
    }
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const sceneViewport: HTMLDivElement = viewport;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dce8e7");
    scene.fog = new THREE.Fog("#ebe6dc", 28, 48);

    const camera = new THREE.PerspectiveCamera(
      68,
      sceneViewport.clientWidth / Math.max(sceneViewport.clientHeight, 1),
      0.1,
      80,
    );
    camera.position.set(0, 1.65, 13.6);
    camera.rotation.order = "YXZ";

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      const message =
        error instanceof Error ? ` ${error.message}` : "";
      const errorFrame = window.requestAnimationFrame(() =>
        setSceneError(
          `This browser could not start the 3D store.${message} Use the Collections link to keep browsing.`,
        ),
      );
      return () => window.cancelAnimationFrame(errorFrame);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(sceneViewport.clientWidth, sceneViewport.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute(
      "aria-label",
      "Walkable LuxTee store. Start outside, look through the glass entry, then walk inside to browse the parallel clothing displays beneath a white, beige, and brown ceiling. Drag to look around, use WASD or arrow keys to walk, and click a product to inspect it.",
    );
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";
    sceneViewport.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const environmentScene = new RoomEnvironment();
    const environmentTarget = pmremGenerator.fromScene(environmentScene);
    scene.environment = environmentTarget.texture;

    scene.add(new THREE.HemisphereLight("#f4fbff", "#b39e80", 1.6));
    const keyLight = new THREE.DirectionalLight("#fff3dc", 2.2);
    keyLight.position.set(13, 7.5, -1.5);
    keyLight.target.position.set(0, 0.6, -1.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.00015;
    keyLight.shadow.normalBias = 0.035;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.camera.far = 36;
    scene.add(keyLight);
    scene.add(keyLight.target);

    let disposed = false;
    let hangerTemplate: HangerTemplate | null = null;
    const pickableObjects: THREE.Object3D[] = [];
    const productsByObject = new Map<THREE.Object3D, Product>();
    buildStoreScene(scene);
    const placements = getGarmentPlacements(products);

    for (const placement of placements) {
      const { product, position, rotationY, photoHeight } = placement;
      const frontSource = product.images?.front;
      const backSource = product.images?.back;

      void Promise.allSettled([
        frontSource
          ? loadGarmentPhotoTexture(frontSource)
          : Promise.reject(
              new Error(`Front photo is missing for ${product.name}.`),
            ),
        backSource
          ? loadGarmentPhotoTexture(backSource)
          : Promise.reject(
              new Error(`Back photo is missing for ${product.name}.`),
            ),
      ]).then((results) => {
        if (disposed) {
          for (const result of results) {
            if (result.status === "fulfilled") {
              result.value.texture.dispose();
            }
          }
          return;
        }

        const failed = results.find((result) => result.status === "rejected");
        if (failed?.status === "rejected") {
          for (const result of results) {
            if (result.status === "fulfilled") {
              result.value.texture.dispose();
            }
          }
          const error =
            failed.reason instanceof Error
              ? failed.reason.message
              : String(failed.reason);
          setPhotoError(error);
          return;
        }

        const [frontResult, backResult] = results;
        if (
          frontResult.status !== "fulfilled" ||
          backResult.status !== "fulfilled"
        ) {
          return;
        }

        const display = new THREE.Group();
        display.position.copy(position);
        display.rotation.y = rotationY;
        const front = createGarmentPhotoMesh(
          frontResult.value,
          photoHeight,
          1,
        );
        const back = createGarmentPhotoMesh(
          backResult.value,
          photoHeight,
          -1,
        );
        for (const photo of [front, back]) {
          photo.userData.productId = product.id;
          display.add(photo);
          pickableObjects.push(photo);
          productsByObject.set(photo, product);
        }
        scene.add(display);
      });
    }

    void loadHangerTemplate()
      .then((template) => {
        if (disposed) {
          disposeHangerTemplate(template);
          return;
        }
        hangerTemplate = template;
        for (const mesh of createHangerInstances(
          placements,
          template,
          rackRailHeight,
        )) {
          scene.add(mesh);
        }
      })
      .catch((error: unknown) => {
        if (!disposed) {
          const message =
            error instanceof Error ? error.message : String(error);
          setPhotoError(`3D hangers could not be loaded. ${message}`);
        }
      });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const movementKeys = movementKeysRef.current;
    const obstacles = [
      ...rackAssignments.map(({ x }) => ({
        minX: x - 0.55,
        maxX: x + 0.55,
        minZ: -4.8,
        maxZ: 4.8,
      })),
      { minX: -2, maxX: 2, minZ: -7.25, maxZ: -5.65 },
      { minX: 8.1, maxX: 9.3, minZ: -8.9, maxZ: -7.8 },
    ];

    let yaw = 0;
    let pitch = 0;
    let pointerDown = false;
    let dragging = false;
    let pointerId = -1;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let frameId = 0;
    let previousFrameTime = 0;

    function updatePointer(event: PointerEvent) {
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    }

    function findHoveredProduct(event: PointerEvent) {
      updatePointer(event);
      const intersection = raycaster.intersectObjects(pickableObjects, false)[0];
      return intersection
        ? productsByObject.get(intersection.object) ?? null
        : null;
    }

    function onPointerDown(event: PointerEvent) {
      renderer.domElement.focus();
      pointerDown = true;
      dragging = false;
      pointerId = event.pointerId;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: PointerEvent) {
      if (pointerDown && event.pointerId === pointerId) {
        const deltaX = event.clientX - lastPointerX;
        const deltaY = event.clientY - lastPointerY;
        if (Math.abs(deltaX) + Math.abs(deltaY) > 2) {
          dragging = true;
        }
        yaw -= deltaX * 0.006;
        pitch = THREE.MathUtils.clamp(pitch - deltaY * 0.003, -0.8, 0.8);
        camera.rotation.set(pitch, yaw, 0);
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        renderer.domElement.style.cursor = "grabbing";
        return;
      }

      renderer.domElement.style.cursor = findHoveredProduct(event)
        ? "pointer"
        : "grab";
    }

    function onPointerUp(event: PointerEvent) {
      if (!pointerDown || event.pointerId !== pointerId) {
        return;
      }

      if (!dragging) {
        const product = findHoveredProduct(event);
        if (product) {
          setSelectedProduct(product);
        }
      }
      pointerDown = false;
      pointerId = -1;
      renderer.domElement.style.cursor = "grab";
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (document.activeElement !== renderer.domElement) {
        return;
      }
      const key = event.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "q",
          "e",
          "arrowup",
          "arrowleft",
          "arrowdown",
          "arrowright",
        ].includes(key)
      ) {
        event.preventDefault();
        movementKeys.add(key);
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      movementKeys.delete(event.key.toLowerCase());
    }

    function collides(
      x: number,
      z: number,
      previousX: number,
      previousZ: number,
    ) {
      if (Math.abs(x) > 9 || z < -9 || z > 16) {
        return true;
      }
      const crossedEntrance =
        (previousZ > 9.78 && z <= 9.78) ||
        (previousZ <= 9.78 && z > 9.78);
      if (crossedEntrance && Math.abs(x) > 0.98) {
        return true;
      }
      return obstacles.some(
        (obstacle) =>
          x > obstacle.minX &&
          x < obstacle.maxX &&
          z > obstacle.minZ &&
          z < obstacle.maxZ,
      );
    }

    function animate(time: number) {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min((time - previousFrameTime) / 1000, 0.05);
      previousFrameTime = time;

      const turnAmount =
        Number(movementKeys.has("q")) - Number(movementKeys.has("e"));
      if (turnAmount !== 0) {
        yaw += turnAmount * 2.2 * delta;
        camera.rotation.y = yaw;
      }

      const forwardAmount =
        Number(movementKeys.has("w") || movementKeys.has("arrowup")) -
        Number(movementKeys.has("s") || movementKeys.has("arrowdown"));
      const rightAmount =
        Number(movementKeys.has("d") || movementKeys.has("arrowright")) -
        Number(movementKeys.has("a") || movementKeys.has("arrowleft"));

      if (forwardAmount !== 0 || rightAmount !== 0) {
        const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
        const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
        const movement = forward
          .multiplyScalar(forwardAmount)
          .add(right.multiplyScalar(rightAmount))
          .normalize()
          .multiplyScalar(3.1 * delta);
        const nextX = camera.position.x + movement.x;
        const nextZ = camera.position.z + movement.z;
        if (
          !collides(
            nextX,
            camera.position.z,
            camera.position.x,
            camera.position.z,
          )
        ) {
          camera.position.x = nextX;
        }
        if (
          !collides(
            camera.position.x,
            nextZ,
            camera.position.x,
            camera.position.z,
          )
        ) {
          camera.position.z = nextZ;
        }
      }

      renderer.render(scene, camera);
    }

    function onResize() {
      const width = sceneViewport.clientWidth;
      const height = sceneViewport.clientHeight;
      if (width === 0 || height === 0) {
        return;
      }
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(sceneViewport);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      movementKeys.clear();
      disposeScene(scene);
      if (hangerTemplate) {
        disposeHangerTemplate(hangerTemplate);
      }
      disposeScene(environmentScene);
      environmentTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (sceneViewport.contains(renderer.domElement)) {
        sceneViewport.removeChild(renderer.domElement);
      }
    };
  }, [products]);

  const bindControl = (key: MoveKey) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      handleMobileMove(key, true);
    },
    onPointerUp: () => handleMobileMove(key, false),
    onPointerCancel: () => handleMobileMove(key, false),
    onLostPointerCapture: () => handleMobileMove(key, false),
  });

  return (
    <div>
      <div className="theme-contrast relative overflow-hidden rounded-2xl border border-zinc-700 bg-[#1a1918]">
        <div
          ref={viewportRef}
          className="h-[460px] w-full sm:h-[600px] lg:h-[680px]"
        />
        {sceneError && (
          <div
            role="alert"
            className="absolute inset-0 flex items-center justify-center bg-[#1a1918] p-8 text-center text-sm text-zinc-300"
          >
            {sceneError}
          </div>
        )}
        {!sceneError && (
          <>
            <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-white/15 bg-black/55 px-4 py-3 text-xs leading-5 text-white backdrop-blur-sm sm:left-6 sm:top-6">
              <p className="font-medium">Welcome to LuxTee</p>
              <p className="text-zinc-300">Start outside; walk through the glass entry</p>
              <p className="text-zinc-300">
                WASD / arrows to walk · drag to look
              </p>
              <p className="text-zinc-300">Hold Q / E to turn in place</p>
              <p className="text-zinc-300">Click a product to inspect</p>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-zinc-200 backdrop-blur-sm sm:bottom-6 sm:left-6">
              LuxTee / Flagship store
            </div>
            {photoError && (
              <p
                role="status"
                className="absolute right-4 top-4 max-w-[min(24rem,calc(100%-2rem))] rounded-lg bg-black/75 px-3 py-2 text-xs text-white"
              >
                {photoError}
              </p>
            )}
            <div
              aria-label="Store movement controls"
              className="absolute bottom-4 right-4 grid grid-cols-3 gap-1.5 sm:bottom-6 sm:right-6 lg:hidden"
            >
              <span />
              <button
                type="button"
                aria-label="Walk forward"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-lg border border-white/20 bg-black/65 text-white"
                {...bindControl("w")}
              >
                <ArrowUp size={18} />
              </button>
              <span />
              <button
                type="button"
                aria-label="Walk left"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-lg border border-white/20 bg-black/65 text-white"
                {...bindControl("a")}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Walk backward"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-lg border border-white/20 bg-black/65 text-white"
                {...bindControl("s")}
              >
                <ArrowDown size={18} />
              </button>
              <button
                type="button"
                aria-label="Walk right"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-lg border border-white/20 bg-black/65 text-white"
                {...bindControl("d")}
              >
                <ArrowRight size={18} />
              </button>
            </div>
            <div
              aria-label="Store rotation controls"
              className="absolute right-4 bottom-40 flex gap-2 sm:right-6 lg:bottom-6"
            >
              <button
                type="button"
                aria-label="Turn store view left"
                title="Hold to turn left"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-full border border-white/20 bg-black/65 text-white hover:bg-black/85"
                {...bindControl("q")}
              >
                <RotateCcw size={17} />
              </button>
              <button
                type="button"
                aria-label="Turn store view right"
                title="Hold to turn right"
                className="flex h-11 w-11 touch-none items-center justify-center rounded-full border border-white/20 bg-black/65 text-white hover:bg-black/85"
                {...bindControl("e")}
              >
                <RotateCw size={17} />
              </button>
            </div>
            {selectedProduct && (
              <aside
                aria-live="polite"
                className="absolute right-4 top-4 w-[min(19rem,calc(100%-2rem))] rounded-xl border border-zinc-700 bg-black/90 p-5 text-white shadow-2xl backdrop-blur-sm sm:right-6"
              >
                <button
                  type="button"
                  aria-label="Close selected product"
                  onClick={() => setSelectedProduct(null)}
                  className="absolute right-3 top-3 rounded-full p-1 text-zinc-400 hover:text-white"
                >
                  <X size={16} />
                </button>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  You found
                </p>
                <h2 className="mt-2 pr-6 text-lg font-medium">
                  {selectedProduct.name}
                </h2>
                <p className="mt-1 text-sm text-zinc-300">
                  {formatPrice(selectedProduct.price)} ·{" "}
                  {selectedProduct.material}
                </p>
                {selectedProduct.images?.front && (
                  <div className="relative mt-3 aspect-square overflow-hidden rounded-lg bg-[#f2f0eb]">
                    <Image
                      src={selectedProduct.images.front}
                      alt={`Front view of the ${getProductShowcaseColor(selectedProduct)} ${selectedProduct.name}`}
                      fill
                      sizes="16rem"
                      unoptimized
                      className="object-contain"
                    />
                  </div>
                )}
                <Link
                  href={`/products/${selectedProduct.slug}`}
                  className="mt-4 inline-flex rounded-full bg-white px-5 py-2.5 text-xs font-medium text-black hover:bg-zinc-200"
                >
                  Choose size & color
                </Link>
              </aside>
            )}
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        Use your keyboard or the on-screen controls to move. Drag inside the
        store to look around; hold Q/E or the turn buttons to rotate 360°.
      </p>
    </div>
  );
}

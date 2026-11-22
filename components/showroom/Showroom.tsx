"use client";

import Link from "next/link";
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
import { formatPrice } from "@/lib/format-price";
import { getColorValue } from "@/components/products/product-colors";
import {
  createTShirtGeometry,
  disposeScene,
} from "@/components/three/scene-utils";
import type { Product } from "@/types/product";

type WalkableStoreProps = {
  products: Product[];
};

type MoveKey = "w" | "a" | "s" | "d" | "q" | "e";

const rackAssignments = [
  { title: "NEW ARRIVALS", products: [0, 1, 2, 3, 4], position: "front" },
  { title: "THE DAILY ROTATION", products: [5, 6, 7, 8, 9], position: "left" },
  { title: "STUDIO PICKS", products: [10, 11, 12, 13, 14], position: "right" },
  { title: "FEATURED RAIL", products: [15, 16, 17, 18, 19], position: "back" },
] as const;

const productColor = (product: Product) =>
  new THREE.Color(getColorValue(product.colors[0] ?? "Black"));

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
    new THREE.PlaneGeometry(3.6, 0.9),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
  sign.position.set(...position);
  sign.rotation.y = rotationY;
  scene.add(sign);
}

function buildStoreScene(
  scene: THREE.Scene,
  products: Product[],
  pickableObjects: THREE.Object3D[],
  productsByObject: Map<THREE.Object3D, Product>,
) {
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: "#bcb2a3",
    roughness: 0.92,
  });
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: "#ded8ce",
    roughness: 0.95,
  });
  const rackMaterial = new THREE.MeshStandardMaterial({
    color: "#282727",
    metalness: 0.55,
    roughness: 0.38,
  });
  const teeGeometry = createTShirtGeometry();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  addBox(scene, [20, 6, 0.25], [0, 3, -10], wallMaterial);
  addBox(scene, [0.25, 6, 20], [-10, 3, 0], wallMaterial);
  addBox(scene, [0.25, 6, 20], [10, 3, 0], wallMaterial);

  const slatMaterial = new THREE.MeshStandardMaterial({
    color: "#c5b9a7",
    roughness: 0.9,
  });
  for (let x = -8.7; x <= 8.7; x += 0.65) {
    addBox(scene, [0.035, 4.8, 0.035], [x, 3, -9.83], slatMaterial);
  }

  const spotLightMaterial = new THREE.MeshBasicMaterial({ color: "#fff2d6" });
  for (const x of [-6, -2, 2, 6]) {
    const light = new THREE.PointLight("#ffe5bb", 90, 12, 2);
    light.position.set(x, 5, -1.5);
    scene.add(light);
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 8),
      spotLightMaterial,
    );
    lamp.position.set(x, 5.65, -1.5);
    scene.add(lamp);
  }

  const tableMaterial = new THREE.MeshStandardMaterial({
    color: "#4b4137",
    roughness: 0.68,
  });
  addBox(scene, [11.8, 0.12, 0.1], [0, 2.45, 2.6], rackMaterial);
  for (const x of [-5.8, 5.8]) {
    addCylinderBetween(
      scene,
      new THREE.Vector3(x, 0.1, 2.6),
      new THREE.Vector3(x, 2.45, 2.6),
      0.055,
      rackMaterial,
    );
    addBox(scene, [0.5, 0.1, 0.55], [x, 0.08, 2.6], rackMaterial);
  }
  addBox(scene, [4.8, 0.65, 1.7], [0, 0.36, -0.7], tableMaterial);
  addBox(scene, [5, 0.12, 1.9], [0, 0.77, -0.7], rackMaterial);
  addBox(scene, [0.12, 0.1, 0.12], [0, 0.85, -0.7], spotLightMaterial);

  function addProductRail(
    assignment: (typeof rackAssignments)[number],
    railIndex: number,
  ) {
    const assignedProducts = assignment.products
      .map((index) => products[index])
      .filter((product): product is Product => product !== undefined);
    const isSideRail =
      assignment.position === "left" || assignment.position === "right";
    const isLeftRail = assignment.position === "left";
    const isBackRail = assignment.position === "back";
    const railX = isLeftRail ? -7.1 : 7.1;
    const railZ = isSideRail ? -4.5 : isBackRail ? -6.9 : 2.6;
    const railStart = isSideRail
      ? new THREE.Vector3(railX, 2.45, -5.7)
      : new THREE.Vector3(-5.8, 2.45, railZ);
    const railEnd = isSideRail
      ? new THREE.Vector3(railX, 2.45, 5.7)
      : new THREE.Vector3(5.8, 2.45, railZ);

    addCylinderBetween(scene, railStart, railEnd, 0.055, rackMaterial);

    for (const z of [-5.7, 5.7]) {
      const postX = isSideRail ? railX : z;
      const postZ = isSideRail ? z : railZ;
      addCylinderBetween(
        scene,
        new THREE.Vector3(postX, 0.08, postZ),
        new THREE.Vector3(postX, 2.45, postZ),
        0.06,
        rackMaterial,
      );
      addBox(scene, [0.42, 0.09, 0.42], [postX, 0.06, postZ], rackMaterial);
    }

    const count = assignedProducts.length;
    assignedProducts.forEach((product, index) => {
      const spread = (index - (count - 1) / 2) * 1.8;
      const position = isSideRail
        ? new THREE.Vector3(railX, 1.4, spread)
        : new THREE.Vector3(spread, 1.4, railZ);
      const shirt = new THREE.Mesh(
        teeGeometry,
        new THREE.MeshStandardMaterial({
          color: productColor(product),
          roughness: 0.82,
          side: THREE.DoubleSide,
        }),
      );
      shirt.position.copy(position);
      shirt.rotation.y = isLeftRail ? Math.PI / 2 : isSideRail ? -Math.PI / 2 : 0;
      shirt.castShadow = true;
      shirt.userData.productId = product.id;
      scene.add(shirt);
      pickableObjects.push(shirt);
      productsByObject.set(shirt, product);

      const hanger = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.018, 6, 18, Math.PI),
        rackMaterial,
      );
      hanger.position.set(position.x, 2.02, position.z);
      hanger.rotation.x = Math.PI;
      if (isSideRail) {
        hanger.rotation.y = isLeftRail ? Math.PI / 2 : -Math.PI / 2;
      } else {
        hanger.rotation.y = Math.PI;
      }
      scene.add(hanger);
    });

    const signPosition: [number, number, number] = isSideRail
      ? [railX, 3.35, 0]
      : [0, 3.35, railZ];
    const signRotation = isLeftRail ? Math.PI / 2 : isSideRail ? -Math.PI / 2 : 0;
    addSign(scene, assignment.title, signPosition, signRotation);

    if (railIndex === 2) {
      addBox(scene, [1.4, 1.1, 0.12], [0, 1.45, -8.7], tableMaterial);
      addSign(scene, "LUXTEE", [0, 2.15, -8.6]);
    }
  }

  rackAssignments.forEach(addProductRail);
}

export default function Showroom({ products }: WalkableStoreProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const movementKeysRef = useRef(new Set<string>());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sceneError, setSceneError] = useState<string | null>(null);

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
    scene.background = new THREE.Color("#1a1918");
    scene.fog = new THREE.Fog("#1a1918", 17, 34);

    const camera = new THREE.PerspectiveCamera(
      68,
      sceneViewport.clientWidth / Math.max(sceneViewport.clientHeight, 1),
      0.1,
      80,
    );
    camera.position.set(0, 1.65, 8.4);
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
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute(
      "aria-label",
      "Walkable LuxTee store. Drag to look around, use WASD or arrow keys to walk, and click a shirt to inspect it.",
    );
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";
    sceneViewport.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#f4e8d8", "#4b4137", 2.3));
    const keyLight = new THREE.DirectionalLight("#fff1d9", 2.4);
    keyLight.position.set(-4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const pickableObjects: THREE.Object3D[] = [];
    const productsByObject = new Map<THREE.Object3D, Product>();
    buildStoreScene(scene, products, pickableObjects, productsByObject);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const movementKeys = movementKeysRef.current;
    const obstacles = [
      { minX: -5.9, maxX: 5.9, minZ: 2.05, maxZ: 3.15 },
      { minX: -7.6, maxX: -6.5, minZ: -5.9, maxZ: 5.9 },
      { minX: 6.5, maxX: 7.6, minZ: -5.9, maxZ: 5.9 },
      { minX: -5.9, maxX: 5.9, minZ: -7.45, maxZ: -6.35 },
      { minX: -2.6, maxX: 2.6, minZ: -1.65, maxZ: 0.25 },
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

    function collides(x: number, z: number) {
      if (Math.abs(x) > 9 || z < -9 || z > 9) {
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
        if (!collides(nextX, camera.position.z)) {
          camera.position.x = nextX;
        }
        if (!collides(camera.position.x, nextZ)) {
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
              <p className="font-medium">Walk the floor</p>
              <p className="text-zinc-300">
                WASD / arrows to walk · drag to look
              </p>
              <p className="text-zinc-300">Hold Q / E to turn in place</p>
              <p className="text-zinc-300">Click a T-shirt to inspect</p>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-zinc-200 backdrop-blur-sm sm:bottom-6 sm:left-6">
              LuxTee / Flagship store
            </div>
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

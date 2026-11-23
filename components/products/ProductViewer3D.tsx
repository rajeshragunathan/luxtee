"use client";

import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createFabricTexture,
  createTShirtGeometry,
  createTShirtNeckSeam,
  createWoodenHanger,
  disposeScene,
} from "@/components/three/scene-utils";
import {
  getColorValue,
  getProductShowcaseColor,
} from "@/components/products/product-colors";
import ProductArtwork from "@/components/products/ProductArtwork";
import type { Product } from "@/types/product";

function createChestMark(product: Product) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.fillStyle = "#f3eee6";
  context.font = "600 78px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(
    product.category === "Graphic" || product.category === "Limited"
      ? "LUX / 01"
      : "LUXTEE",
    canvas.width / 2,
    canvas.height / 2,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function ProductViewer3D({
  product,
  color,
}: {
  product: Product;
  color: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const neckSeamMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const autoRotateRef = useRef(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [sceneError, setSceneError] = useState<string | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const shirtColor = getColorValue(color);
    materialRef.current?.color.set(shirtColor);
    neckSeamMaterialRef.current?.color.set(
      new THREE.Color(shirtColor).multiplyScalar(0.72),
    );
  }, [color]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const sceneViewport: HTMLDivElement = viewport;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f2f0eb");
    const camera = new THREE.PerspectiveCamera(
      37,
      sceneViewport.clientWidth / Math.max(sceneViewport.clientHeight, 1),
      0.1,
      40,
    );
    camera.position.set(0, 0.08, 4.1);
    camera.lookAt(0, 0.05, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      const message =
        error instanceof Error ? ` ${error.message}` : "";
      const errorFrame = window.requestAnimationFrame(() =>
        setSceneError(
          `3D preview is unavailable in this browser.${message} Showing an illustration instead.`,
        ),
      );
      return () => window.cancelAnimationFrame(errorFrame);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(sceneViewport.clientWidth, sceneViewport.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute(
      "aria-label",
      `Rotating 3D preview of ${product.name}. Drag horizontally to spin it around.`,
    );
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";
    sceneViewport.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#ffffff", "#82786d", 2.2));
    const keyLight = new THREE.DirectionalLight("#fff5e8", 3);
    keyLight.position.set(-3, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight("#ffffff", 1.4);
    rimLight.position.set(4, 2, -3);
    scene.add(rimLight);

    const model = new THREE.Group();
    model.rotation.y = -0.32;
    modelRef.current = model;
    const fabricTexture = createFabricTexture();
    const shirtMaterial = new THREE.MeshStandardMaterial({
      color: getColorValue(getProductShowcaseColor(product)),
      map: fabricTexture ?? undefined,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    materialRef.current = shirtMaterial;
    const shirt = new THREE.Mesh(createTShirtGeometry(), shirtMaterial);
    shirt.position.y = -0.15;
    shirt.castShadow = true;
    shirt.receiveShadow = true;
    model.add(shirt);
    const hanger = createWoodenHanger();
    hanger.position.y = -0.15;
    model.add(hanger);

    const neckSeam = createTShirtNeckSeam(
      getColorValue(getProductShowcaseColor(product)),
    );
    neckSeam.position.y = -0.15;
    model.add(neckSeam);
    neckSeamMaterialRef.current =
      neckSeam.material instanceof THREE.MeshStandardMaterial
        ? neckSeam.material
        : null;

    const chestTexture = createChestMark(product);
    if (chestTexture) {
      const chestMark = new THREE.Mesh(
        new THREE.PlaneGeometry(0.38, 0.14),
        new THREE.MeshBasicMaterial({
          map: chestTexture,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      chestMark.position.set(0, 0.17, 0.32);
      model.add(chestMark);
    }

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.84, 0.12, 48),
      new THREE.MeshStandardMaterial({
        color: "#393634",
        metalness: 0.18,
        roughness: 0.48,
      }),
    );
    platform.position.y = -0.93;
    platform.receiveShadow = true;
    scene.add(platform);
    scene.add(model);

    let pointerDown = false;
    let pointerId = -1;
    let lastX = 0;
    let lastY = 0;
    let pitch = 0;
    let frameId = 0;
    let previousFrameTime = 0;

    function onPointerDown(event: PointerEvent) {
      pointerDown = true;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      autoRotateRef.current = false;
      setAutoRotate(false);
      renderer.domElement.focus();
      renderer.domElement.setPointerCapture(event.pointerId);
      renderer.domElement.style.cursor = "grabbing";
    }

    function onPointerMove(event: PointerEvent) {
      if (!pointerDown || event.pointerId !== pointerId) {
        return;
      }

      model.rotation.y += (event.clientX - lastX) * 0.008;
      pitch = THREE.MathUtils.clamp(
        pitch + (event.clientY - lastY) * 0.003,
        -0.35,
        0.35,
      );
      model.rotation.x = pitch;
      lastX = event.clientX;
      lastY = event.clientY;
    }

    function onPointerUp(event: PointerEvent) {
      if (!pointerDown || event.pointerId !== pointerId) {
        return;
      }
      pointerDown = false;
      pointerId = -1;
      renderer.domElement.style.cursor = "grab";
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    }

    function animate(time: number) {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min((time - previousFrameTime) / 1000, 0.05);
      previousFrameTime = time;
      if (autoRotateRef.current && !pointerDown) {
        model.rotation.y += delta * 0.24;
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
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      disposeScene(scene);
      renderer.dispose();
      if (sceneViewport.contains(renderer.domElement)) {
        sceneViewport.removeChild(renderer.domElement);
      }
      modelRef.current = null;
      materialRef.current = null;
      neckSeamMaterialRef.current = null;
    };
  }, [product]);

  function rotate(step: number) {
    const model = modelRef.current;
    if (model) {
      model.rotation.y += step * (Math.PI / 4);
    }
    autoRotateRef.current = false;
    setAutoRotate(false);
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-[#f2f0eb]">
        {sceneError ? (
          <div className="relative">
            <ProductArtwork product={product} color={color} />
            <p
              role="alert"
              className="theme-contrast absolute inset-x-3 bottom-3 rounded-lg bg-black/75 px-3 py-2 text-center text-xs text-white"
            >
              {sceneError}
            </p>
          </div>
        ) : (
          <div ref={viewportRef} className="aspect-[4/5] w-full" />
        )}
        {!sceneError && (
          <div className="theme-contrast absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-zinc-700/70 bg-black/75 p-1 text-white shadow-lg">
            <button
              type="button"
              aria-label="Rotate product left"
              title="Rotate left"
              onClick={() => rotate(-1)}
              className="rounded-full p-2 text-zinc-200 transition hover:bg-white/15 hover:text-white"
            >
              <RotateCcw size={17} />
            </button>
            <button
              type="button"
              aria-label={autoRotate ? "Pause auto-rotation" : "Start auto-rotation"}
              onClick={() => setAutoRotate((current) => !current)}
              className="rounded-full p-2 text-zinc-200 transition hover:bg-white/15 hover:text-white"
            >
              {autoRotate ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button
              type="button"
              aria-label="Rotate product right"
              title="Rotate right"
              onClick={() => rotate(1)}
              className="rounded-full p-2 text-zinc-200 transition hover:bg-white/15 hover:text-white"
            >
              <RotateCw size={17} />
            </button>
          </div>
        )}
      </div>
      {!sceneError && (
        <p className="mt-3 text-center text-xs text-zinc-500">
          Drag to spin 360° · Auto-rotates
        </p>
      )}
    </div>
  );
}

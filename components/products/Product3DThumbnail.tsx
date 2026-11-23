"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ProductArtwork from "@/components/products/ProductArtwork";
import {
  createFabricTexture,
  createTShirtGeometry,
  createWoodenHanger,
  createTShirtNeckSeam,
  disposeScene,
} from "@/components/three/scene-utils";
import { getColorValue } from "@/components/products/product-colors";
import type { Product } from "@/types/product";

export default function Product3DThumbnail({
  product,
  color,
}: {
  product: Product;
  color: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      window.requestAnimationFrame(() => setIsNearViewport(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isNearViewport || imageSource || renderError) {
      return;
    }

    let disposed = false;
    let updateFrame = 0;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f2f0eb");
    const camera = new THREE.PerspectiveCamera(36, 4 / 5, 0.1, 20);
    camera.position.set(0, 0.24, 3.65);
    camera.lookAt(0, 0.26, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch (error) {
      const message =
        error instanceof Error ? ` ${error.message}` : "";
      updateFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          setRenderError(`3D preview unavailable.${message}`);
        }
      });
      return () => {
        disposed = true;
        window.cancelAnimationFrame(updateFrame);
      };
    }

    renderer.setPixelRatio(1);
    renderer.setSize(400, 500);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    scene.add(new THREE.HemisphereLight("#ffffff", "#aaa092", 2.2));
    const keyLight = new THREE.DirectionalLight("#fff5e8", 3.2);
    keyLight.position.set(-2.8, 4.5, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#dce8f4", 1.2);
    fillLight.position.set(3.2, 1.8, 2.5);
    scene.add(fillLight);

    const model = new THREE.Group();
    model.rotation.y = -0.42;
    const fabricTexture = createFabricTexture();
    const shirtMaterial = new THREE.MeshStandardMaterial({
      color: getColorValue(color),
      map: fabricTexture ?? undefined,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const shirt = new THREE.Mesh(createTShirtGeometry(), shirtMaterial);
    shirt.position.y = -0.15;
    shirt.castShadow = true;
    shirt.receiveShadow = true;
    model.add(shirt);
    const neckSeam = createTShirtNeckSeam(getColorValue(color));
    neckSeam.position.y = -0.15;
    model.add(neckSeam);

    const hanger = createWoodenHanger();
    hanger.position.y = -0.15;
    model.add(hanger);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 4),
      new THREE.ShadowMaterial({ opacity: 0.12 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.72;
    ground.receiveShadow = true;
    scene.add(ground);
    scene.add(model);

    try {
      renderer.render(scene, camera);
      const source = renderer.domElement.toDataURL("image/png");
      updateFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          setImageSource(source);
        }
      });
    } catch (error) {
      const message =
        error instanceof Error ? ` ${error.message}` : "";
      updateFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          setRenderError(`Could not render the 3D preview.${message}`);
        }
      });
    } finally {
      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(updateFrame);
    };
  }, [color, imageSource, isNearViewport, renderError]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#f2f0eb]"
    >
      {imageSource ? (
        <Image
          src={imageSource}
          alt={`${color} ${product.name} 3D view on a wooden hanger`}
          width={400}
          height={500}
          unoptimized
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <ProductArtwork product={product} color={color} />
      )}
      {renderError && (
        <p
          role="alert"
          className="absolute inset-x-2 bottom-2 rounded-md bg-black/75 px-2 py-1 text-center text-[10px] text-white"
        >
          {renderError} Showing illustration.
        </p>
      )}
    </div>
  );
}

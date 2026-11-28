"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  createGarmentPhotoMesh,
  loadGarmentPhotoTexture,
} from "@/components/three/garment-models";
import { disposeScene } from "@/components/three/scene-utils";

type PuffedGarmentThumbnailProps = {
  front: string;
  back: string;
  alt: string;
  sizes: string;
};

export default function PuffedGarmentThumbnail({
  front,
  back,
  alt,
  sizes,
}: PuffedGarmentThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const containerElement = containerRef.current;
    const canvasElement = canvasRef.current;
    if (!containerElement || !canvasElement) {
      return;
    }
    const container: HTMLDivElement = containerElement;
    const canvas: HTMLCanvasElement = canvasElement;

    let visible = false;
    let runId = 0;
    let disposeRenderer: (() => void) | null = null;
    let revealFrame: number | null = null;
    let hideFallbackFrame: number | null = null;

    async function startPreview() {
      const currentRun = ++runId;
      let frontPhoto: Awaited<ReturnType<typeof loadGarmentPhotoTexture>> | null =
        null;
      let backPhoto: Awaited<ReturnType<typeof loadGarmentPhotoTexture>> | null =
        null;
      let renderer: THREE.WebGLRenderer | null = null;
      let scene: THREE.Scene | null = null;
      let resizeObserver: ResizeObserver | null = null;

      try {
        [frontPhoto, backPhoto] = await Promise.all([
          loadGarmentPhotoTexture(front),
          loadGarmentPhotoTexture(back),
        ]);
        if (!visible || currentRun !== runId) {
          frontPhoto.texture.dispose();
          backPhoto.texture.dispose();
          return;
        }

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(1);
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;

        scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
        camera.position.set(0, 0, 2.8);
        scene.add(new THREE.HemisphereLight("#ffffff", "#77716a", 1.7));
        const keyLight = new THREE.DirectionalLight("#fff5e5", 2.1);
        keyLight.position.set(-1.5, 2, 4);
        scene.add(keyLight);

        const garment = new THREE.Group();
        garment.rotation.y = -0.14;
        garment.add(createGarmentPhotoMesh(frontPhoto, 1.25, 1));
        garment.add(createGarmentPhotoMesh(backPhoto, 1.25, -1));
        scene.add(garment);

        const render = () => {
          if (!renderer || !scene) {
            return;
          }
          const { clientWidth, clientHeight } = container;
          if (clientWidth === 0 || clientHeight === 0) {
            return;
          }
          camera.aspect = clientWidth / clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(clientWidth, clientHeight, false);
          renderer.render(scene, camera);
        };
        resizeObserver = new ResizeObserver(render);
        resizeObserver.observe(container);
        render();

        disposeRenderer = () => {
          if (revealFrame !== null) {
            cancelAnimationFrame(revealFrame);
            revealFrame = null;
          }
          if (hideFallbackFrame !== null) {
            cancelAnimationFrame(hideFallbackFrame);
            hideFallbackFrame = null;
          }
          resizeObserver?.disconnect();
          if (scene) {
            disposeScene(scene);
          }
          renderer?.dispose();
          renderer = null;
          scene = null;
          canvas.style.opacity = "0";
          if (imageRef.current) {
            imageRef.current.style.opacity = "1";
          }
        };

        revealFrame = requestAnimationFrame(() => {
          revealFrame = null;
          if (!visible || currentRun !== runId) {
            return;
          }
          canvas.style.opacity = "1";
          hideFallbackFrame = requestAnimationFrame(() => {
            hideFallbackFrame = null;
            if (!visible || currentRun !== runId) {
              return;
            }
            if (imageRef.current) {
              imageRef.current.style.opacity = "0";
            }
          });
        });
      } catch (error) {
        frontPhoto?.texture.dispose();
        backPhoto?.texture.dispose();
        resizeObserver?.disconnect();
        if (scene) {
          disposeScene(scene);
        }
        renderer?.dispose();
        if (visible && currentRun === runId) {
          console.error(`Could not render 3D preview for ${front}.`, error);
        }
      }
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!visible) {
            visible = true;
            void startPreview();
          }
          return;
        }

        visible = false;
        runId += 1;
        disposeRenderer?.();
        disposeRenderer = null;
      },
      { rootMargin: "80px" },
    );
    intersectionObserver.observe(container);

    return () => {
      visible = false;
      runId += 1;
      intersectionObserver.disconnect();
      disposeRenderer?.();
    };
  }, [back, front]);

  return (
    <div ref={containerRef} className="absolute inset-0">
      <Image
        ref={imageRef}
        src={front}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized
        className="object-contain transition-opacity duration-200"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}

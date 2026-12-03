'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeTransitionCanvasProps {
  activeIndex: number;
  direction: 1 | -1;
  isTransitioning: boolean;
}

const SECTION_SPACING_X = 18;
const CAMERA_FOV_DEG = 52;
const PARTICLE_COUNT = 580;

interface ScenePalette {
  particleColors: [number, number, number];
  particleOpacity: number;
  coreHighlight: number;
  wireColorPrimary: number;
  wireColorSecondary: number;
  gridMain: number;
  gridSub: number;
}

const getScenePalette = (isDark: boolean): ScenePalette => ({
  particleColors: isDark ? [0x7dd3fc, 0xa5b4fc, 0xe0f2fe] : [0x2563eb, 0x0ea5e9, 0x6366f1],
  particleOpacity: isDark ? 0.78 : 0.52,
  coreHighlight: isDark ? 0.32 : 0.0,
  wireColorPrimary: isDark ? 0x38bdf8 : 0x1d4ed8,
  wireColorSecondary: isDark ? 0xa78bfa : 0x6366f1,
  gridMain: isDark ? 0x38bdf8 : 0x3b82f6,
  gridSub: isDark ? 0x1e293b : 0x94a3b8,
});

const getViewportScale = (height: number): number =>
  (Math.max(height, 1) * 0.5) / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG * 0.5));

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uViewportScale;
  uniform float uBaseSize;
  uniform float uMotionScale;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  attribute float aScale;
  attribute float aAlpha;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSoftness;
  attribute float aColorMix;

  varying float vAlpha;
  varying float vSoftness;
  varying vec3 vColor;

  void main() {
    vec3 pos = position;
    float driftT = uTime * 0.28 * aSpeed + aPhase;

    // Gentle organic 3D micro-currents so particles float independently
    pos.x += sin(driftT * 0.7 + pos.y * 0.15) * 0.35 * uMotionScale;
    pos.y += cos(driftT * 0.9 + pos.x * 0.12) * 0.32 * uMotionScale;
    pos.z += sin(driftT * 0.55 + pos.x * 0.08) * 0.25 * uMotionScale;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float viewDepth = max(-mvPosition.z, 0.5);

    // Perspective point sizing with safe minimum radius for anti-aliased circular falloff
    float perspectiveSize = (uBaseSize * aScale) * (uViewportScale / viewDepth) * uPixelRatio;
    gl_PointSize = clamp(perspectiveSize, 2.2 * uPixelRatio, 72.0 * uPixelRatio);

    // Atmospheric near/far depth fade + gentle organic breathing
    float nearFade = smoothstep(0.8, 4.0, viewDepth);
    float farFade = 1.0 - smoothstep(22.0, 38.0, viewDepth);
    float twinkle = 0.76 + 0.24 * sin(uTime * (0.85 * aSpeed) + aPhase);

    vAlpha = aAlpha * nearFade * farFade * twinkle;
    vSoftness = aSoftness;

    // Smooth 3-stop atmospheric color blend
    vColor = aColorMix < 0.5
      ? mix(uColorA, uColorB, aColorMix * 2.0)
      : mix(uColorB, uColorC, (aColorMix - 0.5) * 2.0);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  uniform float uCoreHighlight;

  varying float vAlpha;
  varying float vSoftness;
  varying vec3 vColor;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered) * 2.0; // 0 at center, 1 at circle perimeter
    if (dist > 1.0) discard;

    // Soft circular bokeh + atmospheric Gaussian halo (eliminates hard square edges)
    float edgeFeather = 1.0 - smoothstep(0.12 * (1.0 - vSoftness), 1.0, dist);
    float glowFalloff = exp(-dist * dist * mix(5.0, 2.0, vSoftness));
    float radialProfile = mix(glowFalloff, edgeFeather * 0.85, vSoftness * 0.45);

    // Guarantee smooth fade to zero before the sprite boundary
    radialProfile *= (1.0 - smoothstep(0.8, 1.0, dist));

    float finalAlpha = uOpacity * vAlpha * radialProfile;
    if (finalAlpha < 0.004) discard;

    // Subtle luminous inner core for crisp star/dust particles in dark mode
    float coreMask = (1.0 - smoothstep(0.0, 0.42, dist)) * (1.0 - vSoftness);
    vec3 finalColor = mix(vColor, vec3(1.0), coreMask * uCoreHighlight);

    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`;

/** Builds multi-layered 3D particle geometry with optical depth-of-field variation. */
function createAtmosphericParticleGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const alphas = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const softnesses = new Float32Array(count);
  const colorMixes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.15) * 114 - 18; // x spanning -35.1..+96.9
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;    // y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 8; // z spanning -21..+5

    const tier = Math.random();
    if (tier < 0.72) {
      // Fine atmospheric dust specks
      scales[i] = 0.45 + Math.random() * 0.5;
      softnesses[i] = 0.15 + Math.random() * 0.23;
      alphas[i] = 0.36 + Math.random() * 0.48;
    } else if (tier < 0.94) {
      // Midground luminous motes
      scales[i] = 1.0 + Math.random() * 0.55;
      softnesses[i] = 0.35 + Math.random() * 0.25;
      alphas[i] = 0.28 + Math.random() * 0.36;
    } else {
      // Soft out-of-focus foreground bokeh orbs
      scales[i] = 1.65 + Math.random() * 0.85;
      softnesses[i] = 0.65 + Math.random() * 0.27;
      alphas[i] = 0.12 + Math.random() * 0.16;
    }

    phases[i] = Math.random() * Math.PI * 2;
    speeds[i] = 0.45 + Math.random() * 0.85;
    colorMixes[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aSoftness', new THREE.BufferAttribute(softnesses, 1));
  geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMixes, 1));
  return geometry;
}

export default function ThreeTransitionCanvas({
  activeIndex,
  direction,
  isTransitioning,
}: ThreeTransitionCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync latest state into refs so the WebGL scene never re-mounts during navigation
  const targetIndexRef = useRef(activeIndex);
  const directionRef = useRef(direction);
  const transitionImpulseRef = useRef(0);

  useEffect(() => {
    targetIndexRef.current = activeIndex;
    directionRef.current = direction;
    if (isTransitioning) {
      transitionImpulseRef.current = 1;
    }
  }, [activeIndex, direction, isTransitioning]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    try {
      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        CAMERA_FOV_DEG,
        window.innerWidth / Math.max(window.innerHeight, 1),
        0.1,
        150
      );
      camera.position.set(targetIndexRef.current * SECTION_SPACING_X, 0.5, 11);

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      // Theme & motion preference helpers
      const getIsDark = () => document.documentElement.classList.contains('dark');
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let isReducedMotion = motionQuery.matches;

      let palette = getScenePalette(getIsDark());

      // 1. Soft Circular 3D Atmospheric Particle Corridor across all 5 horizontal sections
      const particleGeometry = createAtmosphericParticleGeometry(PARTICLE_COUNT);
      const particleUniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uViewportScale: { value: getViewportScale(window.innerHeight) },
        uBaseSize: { value: 0.22 },
        uMotionScale: { value: isReducedMotion ? 0.15 : 1.0 },
        uOpacity: { value: palette.particleOpacity },
        uCoreHighlight: { value: palette.coreHighlight },
        uColorA: { value: new THREE.Color(palette.particleColors[0]) },
        uColorB: { value: new THREE.Color(palette.particleColors[1]) },
        uColorC: { value: new THREE.Color(palette.particleColors[2]) },
      };

      const particleMaterial = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        uniforms: particleUniforms,
        transparent: true,
        depthWrite: false,
        blending: getIsDark() ? THREE.AdditiveBlending : THREE.NormalBlending,
      });

      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      // 2. Five Spatial 3D Wireframe Geometric Landmarks (one per portfolio tab)
      const landmarkGeometries: THREE.BufferGeometry[] = [
        new THREE.IcosahedronGeometry(2.3, 0),
        new THREE.OctahedronGeometry(2.2, 0),
        new THREE.TorusKnotGeometry(1.5, 0.42, 64, 10),
        new THREE.DodecahedronGeometry(2.1, 0),
        new THREE.TorusGeometry(1.85, 0.45, 14, 40),
      ];

      const landmarkMeshes: THREE.Mesh[] = [];
      const landmarkMaterials: THREE.MeshBasicMaterial[] = [];

      landmarkGeometries.forEach((geom, idx) => {
        const mat = new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? palette.wireColorPrimary : palette.wireColorSecondary,
          wireframe: true,
          transparent: true,
          opacity: getIsDark() ? 0.18 : 0.12,
        });
        const mesh = new THREE.Mesh(geom, mat);
        // Offset landmarks cleanly behind each tab plane
        mesh.position.set(
          idx * SECTION_SPACING_X + (idx % 2 === 0 ? 5.2 : -5.2),
          idx % 2 === 0 ? 1.4 : -1.2,
          -9.5
        );
        scene.add(mesh);
        landmarkMeshes.push(mesh);
        landmarkMaterials.push(mat);
      });

      // 3. Subtle Spatial Perspective Floor Grid
      const gridHelper = new THREE.GridHelper(180, 48, palette.gridMain, palette.gridSub);
      gridHelper.position.set(SECTION_SPACING_X * 2, -6.8, -10);
      const gridMaterials = Array.isArray(gridHelper.material)
        ? gridHelper.material
        : [gridHelper.material];
      gridMaterials.forEach((m) => {
        m.transparent = true;
        m.opacity = getIsDark() ? 0.12 : 0.08;
      });
      scene.add(gridHelper);

      // Observe theme class changes on <html>
      const updateThemeColors = () => {
        const isDark = getIsDark();
        palette = getScenePalette(isDark);

        particleUniforms.uColorA.value.setHex(palette.particleColors[0]);
        particleUniforms.uColorB.value.setHex(palette.particleColors[1]);
        particleUniforms.uColorC.value.setHex(palette.particleColors[2]);
        particleUniforms.uOpacity.value = palette.particleOpacity;
        particleUniforms.uCoreHighlight.value = palette.coreHighlight;

        const targetBlending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
        if (particleMaterial.blending !== targetBlending) {
          particleMaterial.blending = targetBlending;
          particleMaterial.needsUpdate = true;
        }

        landmarkMaterials.forEach((mat, idx) => {
          mat.color.setHex(idx % 2 === 0 ? palette.wireColorPrimary : palette.wireColorSecondary);
          mat.opacity = isDark ? 0.18 : 0.12;
        });
        gridMaterials.forEach((m) => {
          m.opacity = isDark ? 0.12 : 0.08;
        });
      };

      const themeObserver = new MutationObserver(updateThemeColors);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });

      const handleMotionChange = (e: MediaQueryListEvent) => {
        isReducedMotion = e.matches;
        particleUniforms.uMotionScale.value = isReducedMotion ? 0.15 : 1.0;
      };
      motionQuery.addEventListener('change', handleMotionChange);

      // Mouse parallax tracking
      const pointer = { x: 0, y: 0 };
      const handlePointerMove = (e: MouseEvent) => {
        pointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        pointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      };
      window.addEventListener('mousemove', handlePointerMove, { passive: true });

      const handleResize = () => {
        if (!renderer) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(window.innerWidth, window.innerHeight);

        camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
        camera.updateProjectionMatrix();

        particleUniforms.uPixelRatio.value = dpr;
        particleUniforms.uViewportScale.value = getViewportScale(window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      let currentCamX = targetIndexRef.current * SECTION_SPACING_X;
      let currentCamZ = 11;
      let currentRotY = 0;
      let isTabVisible = !document.hidden;
      const clock = new THREE.Clock();

      const animate = () => {
        if (!isTabVisible) {
          frameId = 0;
          return;
        }

        frameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        const motionFactor = isReducedMotion ? 0.25 : 1.0;

        particleUniforms.uTime.value = elapsed;

        const targetX = targetIndexRef.current * SECTION_SPACING_X;
        const deltaX = targetX - currentCamX;

        // Smooth camera horizontal fly-through
        currentCamX += deltaX * 0.085;

        // Dynamic Z pull-back & Y-banking proportional to horizontal flight speed
        const speedNorm = Math.min(Math.abs(deltaX) / SECTION_SPACING_X, 1);
        transitionImpulseRef.current *= 0.92;

        const targetZ = 11 + (speedNorm * 4.2 + transitionImpulseRef.current * 1.4) * motionFactor;
        currentCamZ += (targetZ - currentCamZ) * 0.1;

        const targetRotY =
          (-Math.sign(deltaX || 0) * speedNorm * 0.16 - pointer.x * 0.045) * motionFactor;
        currentRotY += (targetRotY - currentRotY) * 0.08;

        camera.position.x = currentCamX + pointer.x * 0.85 * motionFactor;
        camera.position.y = 0.5 - pointer.y * 0.55 * motionFactor;
        camera.position.z = currentCamZ;
        camera.rotation.y = currentRotY;
        camera.rotation.x = -pointer.y * 0.03 * motionFactor;

        // Gentle continuous rotation + active boost on landmarks
        landmarkMeshes.forEach((mesh, idx) => {
          const isTarget = idx === targetIndexRef.current;
          const speedMult = (isTarget ? 1.45 : 0.7) * motionFactor;
          mesh.rotation.x = elapsed * 0.14 * speedMult + idx * 0.5;
          mesh.rotation.y = elapsed * 0.22 * speedMult + idx * 0.9;
          mesh.position.y =
            (idx % 2 === 0 ? 1.4 : -1.2) + Math.sin(elapsed * 0.9 + idx) * 0.35 * motionFactor;
        });

        // Subtle global atmospheric sway layered atop per-particle shader drift
        particles.rotation.z = Math.sin(elapsed * 0.08) * 0.025 * motionFactor;
        particles.position.y = Math.cos(elapsed * 0.22) * 0.2 * motionFactor;

        renderer?.render(scene, camera);
      };

      const handleVisibilityChange = () => {
        isTabVisible = !document.hidden;
        if (isTabVisible && frameId === 0) {
          clock.getDelta();
          animate();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      if (isTabVisible) {
        animate();
      }

      return () => {
        cancelAnimationFrame(frameId);
        themeObserver.disconnect();
        motionQuery.removeEventListener('change', handleMotionChange);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('mousemove', handlePointerMove);
        window.removeEventListener('resize', handleResize);

        particleGeometry.dispose();
        particleMaterial.dispose();
        landmarkGeometries.forEach((g) => g.dispose());
        landmarkMaterials.forEach((m) => m.dispose());
        gridHelper.geometry.dispose();
        gridMaterials.forEach((m) => m.dispose());

        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      // Fallback silently if WebGL context is unavailable
      return;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-10 overflow-hidden"
    />
  );
}

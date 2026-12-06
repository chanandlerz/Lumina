import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type SandMode = 'drift' | 'concentric' | 'gather' | 'scatter';

interface SandCanvasProps {
  mode: SandMode;
  warmth?: number; // 0..1 shifts subtle lavender-rose warmth during Solar-Lunar arc
}

const MODE_MAP: Record<SandMode, number> = {
  drift: 0,
  concentric: 1,
  gather: 2,
  scatter: 3,
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMode;
  uniform float uWarmth;
  uniform vec2 uPointer;
  uniform vec2 uVelocity;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  // Lightweight 2D/3D-style pseudo-curl field for 60fps mobile WebGL
  vec2 curlField(vec2 p, float t) {
    float n1 = sin(p.x * 1.4 + t * 0.35) * cos(p.y * 1.3 - t * 0.25);
    float n2 = cos(p.x * 1.1 - t * 0.28) * sin(p.y * 1.5 + t * 0.32);
    return vec2(-n2, n1);
  }

  void main() {
    vec3 pos = position;

    // Base gentle curl-noise drift
    vec2 flow = curlField(pos.xy * 0.45 + aSeed * 3.1, uTime);
    pos.xy += flow * 0.32;
    pos.z += sin(uTime * 0.4 + aSeed * 6.28) * 0.15;

    // State-aware motion
    float dist = length(pos.xy);
    float angle = atan(pos.y, pos.x);

    if (uMode > 0.5 && uMode < 1.5) {
      // Concentric swirl during onboarding dials
      float swirlSpeed = 0.25 / (0.4 + dist);
      float newAngle = angle + uTime * swirlSpeed * 0.4;
      vec2 swirled = vec2(cos(newAngle), sin(newAngle)) * dist;
      pos.xy = mix(pos.xy, swirled, 0.55);
    } else if (uMode >= 1.5 && uMode < 2.5) {
      // Gather toward center deck during shuffle
      pos.xy *= 0.62 + 0.08 * sin(uTime * 2.4 + aSeed * 10.0);
    } else if (uMode >= 2.5) {
      // Scatter outward when cards are drawn
      vec2 dir = normalize(pos.xy + vec2(0.0001));
      pos.xy += dir * (0.45 + 0.2 * fract(aSeed * 7.3));
    }

    // Touch / pointer reactivity: softly part and follow momentum
    vec2 toParticle = pos.xy - uPointer * vec2(2.4, 3.6);
    float pDist = length(toParticle);
    float influence = smoothstep(1.35, 0.0, pDist);
    vec2 repulse = normalize(toParticle + vec2(0.0001)) * influence * 0.48;
    pos.xy += repulse + uVelocity * influence * 0.35;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = aScale * uPixelRatio * (18.0 / max(-mvPosition.z, 1.0));

    // Subtle warmth shift for Solar-Lunar arc
    vec3 warmTint = vec3(0.96, 0.85, 0.92);
    vColor = mix(aColor, warmTint, uWarmth * 0.28);
    vAlpha = 0.38 + 0.32 * sin(uTime * 0.8 + aSeed * 6.28) * 0.5 + 0.18;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft radial falloff
    float alpha = smoothstep(0.5, 0.08, d) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export function SandCanvas({ mode, warmth = 0 }: SandCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<number>(MODE_MAP[mode]);
  const warmthRef = useRef<number>(warmth);

  useEffect(() => {
    modeRef.current = MODE_MAP[mode];
  }, [mode]);

  useEffect(() => {
    warmthRef.current = warmth;
  }, [warmth]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // 2,200 fine sand & stardust particles
    const count = 2200;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#9D6BFF'), // Soft Amethyst
      new THREE.Color('#D8B4FE'), // Wisteria Glow
      new THREE.Color('#B794F4'), // Lavender
      new THREE.Color('#E9D8FD'), // Pale Pearl Lavender
      new THREE.Color('#7C3AED').lerp(new THREE.Color('#F8F5FC'), 0.55),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.5;

      scales[i] = 0.6 + Math.random() * 1.8;
      seeds[i] = Math.random();

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uMode: { value: modeRef.current },
      uWarmth: { value: warmthRef.current },
      uPointer: { value: new THREE.Vector2(10, 10) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let lastX = 0;
    let lastY = 0;
    let hasPointer = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      if (hasPointer) {
        uniforms.uVelocity.value.x = THREE.MathUtils.clamp((nx - lastX) * 6, -1.5, 1.5);
        uniforms.uVelocity.value.y = THREE.MathUtils.clamp((ny - lastY) * 6, -1.5, 1.5);
      }
      uniforms.uPointer.value.set(nx, ny);
      lastX = nx;
      lastY = ny;
      hasPointer = true;
    };

    const onPointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onPointerLeave = () => {
      hasPointer = false;
      uniforms.uPointer.value.set(10, 10);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const animate = () => {
      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;
      uniforms.uMode.value = THREE.MathUtils.lerp(uniforms.uMode.value, modeRef.current, 0.06);
      uniforms.uWarmth.value = THREE.MathUtils.lerp(uniforms.uWarmth.value, warmthRef.current, 0.05);
      uniforms.uVelocity.value.multiplyScalar(0.92);

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router';
import * as THREE from 'three';
import { useAudio } from '@/contexts/AudioContext';
import { useToast } from '@/contexts/ToastContext';
import Navigation from '@/components/Navigation';
import { ROOMS } from '@/types';
import { addSecret, getSecrets } from '@/lib/storage';

// Import Mini-Games
import RecordPlayerGame from '@/components/games/RecordPlayerGame';
import RotaryPhoneGame from '@/components/games/RotaryPhoneGame';
import RouletteGame from '@/components/games/RouletteGame';
import CocktailMixer from '@/components/games/CocktailMixer';
import TarotGame from '@/components/games/TarotGame';
import SimonSaysShells from '@/components/games/SimonSaysShells';
import ArcadeGame from '@/components/games/ArcadeGame';
import TypewriterGame from '@/components/games/TypewriterGame';

// Simplex noise GLSL functions
const NOISE_GLSL = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec3 p0 = vec3(b0.xy, h.x);
  vec3 p1 = vec3(b0.zw, h.y);
  vec3 p2 = vec3(b1.xy, h.z);
  vec3 p3 = vec3(b1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(p1,p1), dot(p2,p2), dot(p3,p3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,p2), dot(p3,p3)));
}
float fbm(vec3 p) {
  float val = 0.0;
  float amp = 0.5;
  for(int i = 0; i < 4; i++) {
    val += amp * snoise(p);
    p *= 2.0;
    amp *= 0.5;
  }
  return val;
}
`;

// Room 104 - Midnight Jazz Suite Shader
const JAZZ_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = mix(vec3(0.102, 0.039, 0.180), vec3(0.051, 0.043, 0.055), uv.y);
  float n1 = fbm(vec3(uv * 3.0, t * 0.05));
  vec3 smoke = mix(u_color1, u_color2, n1 * 0.5 + 0.5) * 0.2;
  col += smoke * u_intensity;
  float scan = step(0.75, fract(uv.y * 250.0)) * 0.03;
  col -= scan;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 077 - Casino Shader
const CASINO_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  float dist = length(uv - vec2(0.5, 0.4));
  vec3 col = mix(vec3(0.051, 0.043, 0.055), u_color1 * 0.3, smoothstep(0.6, 0.0, dist) * 0.5);
  float blindShift = sin(t * 0.1) * 0.02;
  float blindId = floor((uv.x + blindShift) * 12.0);
  float blindLight = mod(blindId, 2.0);
  float blindFade = smoothstep(0.4, 0.0, uv.y - 0.3);
  col += u_color1 * blindLight * 0.15 * blindFade * u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 303 - Velvet Smoke Lounge Shader
const SMOKE_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = u_color1;
  vec3 p = vec3(uv * 2.0, t * 0.05);
  float warpX = fbm(p + vec3(5.2, 1.3, 0.0));
  float warpY = fbm(p + vec3(1.7, 9.2, 0.0));
  float smoke = fbm(p + vec3(warpX, warpY, 0.0) * 0.5);
  float colorPhase = sin(t * 0.05) * 0.5 + 0.5;
  vec3 smokeColor = mix(mix(vec3(0.42, 0.31, 0.35), u_color2, colorPhase), vec3(0.102, 0.039, 0.180), smoke);
  col = mix(col, smokeColor, smoothstep(-0.3, 0.5, smoke) * 0.6 * u_intensity);
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 212 - Palm Garden Shader
const PALM_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = mix(vec3(0.051, 0.078, 0.071), vec3(0.102, 0.239, 0.239), uv.y);
  for(int i = 0; i < 20; i++) {
    float fi = float(i);
    float rx = fract(fi * 0.618);
    float ry = mod(t * 0.12 + fi * 0.1, 1.2) - 0.1;
    float rain = smoothstep(0.002, 0.0, abs(uv.x - rx)) * smoothstep(0.02, 0.0, abs(uv.y - ry));
    col += vec3(0.49, 0.83, 0.75) * rain * 0.15 * u_intensity;
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 001 - Penthouse Shader
const PENTHOUSE_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = u_color1;
  float neonBand = smoothstep(0.74, 0.72, uv.y) * smoothstep(0.67, 0.70, uv.y);
  vec3 neonColors = mix(vec3(0.83, 0.52, 0.60), vec3(0.61, 0.42, 1.0), sin(uv.x * 6.0 + t * 0.1) * 0.5 + 0.5);
  col += neonColors * neonBand * 0.06 * u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 418 - Neon Dream Arcade Shader
const ARCADE_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = vec3(0.04, 0.02, 0.06);
  vec2 gridUv = fract(uv * 15.0 - vec2(0.0, t * 0.2));
  float grid = step(0.96, gridUv.x) + step(0.96, gridUv.y);
  col = mix(col, vec3(0.0, 0.9, 0.9) * 0.18, grid);
  float n = fbm(vec3(uv * 2.0, t * 0.08));
  col += vec3(1.0, 0.0, 0.5) * smoothstep(0.1, 0.6, n) * 0.25 * u_intensity;
  float scan = step(0.8, fract(uv.y * 300.0)) * 0.04;
  col -= scan;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 101 - Writer's Sanctuary Shader
const WRITER_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

\${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  vec3 col = mix(vec3(0.08, 0.04, 0.02), vec3(0.03, 0.02, 0.01), uv.y);
  float dist = length(uv - vec2(0.25, 0.5));
  float flicker = 1.0 + sin(t * 8.0) * 0.05;
  col += vec3(0.96, 0.76, 0.38) * smoothstep(0.4, 0.0, dist) * 0.25 * flicker * u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 205 - Whispering Archives Shader
const ARCHIVES_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

\${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  
  vec3 baseColor = mix(vec3(0.08, 0.06, 0.04), vec3(0.16, 0.12, 0.09), uv.y);
  
  // Grid lines
  vec2 grid = abs(sin(uv * 15.0));
  float lineGrid = step(0.98, grid.x) + step(0.98, grid.y);
  vec3 col = mix(baseColor, vec3(0.70, 0.55, 0.35) * 0.1, lineGrid * u_intensity);
  
  // Microfilm scan noise
  float n = fbm(vec3(uv * 5.0, t * 0.02));
  col += vec3(0.78, 0.64, 0.44) * n * 0.06 * u_intensity;
  
  // Microfilm scratch line
  float scratch = step(0.998, sin(uv.x * 200.0 + t * 5.0)) * 0.08;
  col += vec3(0.78, 0.64, 0.44) * scratch * u_intensity;
  
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 044 - Neon Rose Cinema Shader
const CINEMA_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

\${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  
  vec3 col = mix(vec3(0.04, 0.02, 0.06), vec3(0.08, 0.04, 0.08), uv.y);
  
  // Projection cone light from top-left (0.0, 1.0)
  vec2 beamDir = normalize(vec2(1.0, -0.6));
  vec2 toUv = uv - vec2(0.0, 1.0);
  float proj = dot(toUv, beamDir);
  vec2 closestPoint = vec2(0.0, 1.0) + proj * beamDir;
  float perpDist = length(uv - closestPoint);
  
  float cone = smoothstep(0.25, 0.0, perpDist / (proj + 0.1)) * step(0.0, proj);
  float flicker = 1.0 + sin(t * 12.0) * 0.15 * cos(t * 3.0);
  
  // Dust particles crossing the projection beam
  float dust = 0.0;
  for(int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 p = vec2(
      fract(sin(fi * 23.4) * 45.3) * 0.8 + t * 0.03,
      fract(cos(fi * 87.1) * 12.4) * 0.8 - t * 0.02
    );
    dust += smoothstep(0.012, 0.0, length(uv - p)) * 0.15;
  }
  
  col += vec3(0.83, 0.52, 0.60) * (cone * 0.22 + dust * cone) * flicker * u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

// Room 110 - Alchemist's Den Shader
const ALCHEMY_FRAG = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_intensity;

\${NOISE_GLSL}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * u_intensity;
  
  vec3 background = vec3(0.06, 0.04, 0.02);
  vec3 copperGlow = vec3(0.91, 0.57, 0.23);
  vec3 sulfurGlow = vec3(0.29, 0.59, 0.49);
  
  vec3 p = vec3(uv * 2.2, t * 0.06);
  float n1 = fbm(p);
  float n2 = fbm(p + vec3(n1, 0.0, 0.0));
  
  vec3 smoke = mix(copperGlow, sulfurGlow, n2 * 0.5 + 0.5) * 0.25;
  vec3 col = background + smoke * u_intensity;
  
  float bubbles = 0.0;
  for(int i = 0; i < 10; i++) {
    float fi = float(i);
    vec2 pos = vec2(
      fract(sin(fi * 762.1) * 312.4),
      mod(t * 0.15 + sin(fi * 12.3), 1.2) - 0.1
    );
    float dist = length(uv - pos);
    bubbles += smoothstep(0.006, 0.0, dist) * 0.4;
  }
  
  col += copperGlow * bubbles * u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

const SHADERS: Record<string, string> = {
  '104': JAZZ_FRAG,
  '077': CASINO_FRAG,
  '303': SMOKE_FRAG,
  '212': PALM_FRAG,
  '001': PENTHOUSE_FRAG,
  '418': ARCADE_FRAG,
  '101': WRITER_FRAG,
  '205': ARCHIVES_FRAG,
  '044': CINEMA_FRAG,
  '110': ALCHEMY_FRAG,
};

// WebGL Background Component
const WebGLBackground: React.FC<{ roomId: string; colors: [string, string] }> = ({ roomId, colors }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const [webglFailed, setWebglFailed] = useState(false);

  const color1 = useMemo(() => {
    const c = new THREE.Color(colors[0]);
    return new THREE.Vector3(c.r, c.g, c.b);
  }, [colors]);

  const color2 = useMemo(() => {
    const c = new THREE.Color(colors[1]);
    return new THREE.Vector3(c.r, c.g, c.b);
  }, [colors]);

  useEffect(() => {
    if (!containerRef.current) return;

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    let disposed = false;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' });
      const dpr = Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      containerRef.current.appendChild(renderer.domElement);

      const uniforms: Record<string, THREE.IUniform> = {
        u_time: { value: 0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_color1: { value: color1 },
        u_color2: { value: color2 },
        u_intensity: { value: 0 },
      };

      const shaderCode = SHADERS[roomId] || JAZZ_FRAG;
      const material = new THREE.ShaderMaterial({
        vertexShader: `void main() { gl_Position = vec4(position, 1.0); }`,
        fragmentShader: shaderCode,
        uniforms,
      });

      const geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const startTime = performance.now();
      const animateIntensity = () => {
        if (disposed) return;
        const elapsed = (performance.now() - startTime) / 1000;
        uniforms.u_intensity.value = Math.min(1, elapsed / 2);
        if (elapsed < 2 && !disposed) requestAnimationFrame(animateIntensity);
      };
      animateIntensity();

      const animate = () => {
        if (disposed) return;
        uniforms.u_time.value = performance.now() / 1000;
        uniforms.u_mouse.value.lerp(new THREE.Vector2(mouseRef.current.x, mouseRef.current.y), 0.05);
        renderer.render(scene, camera);
        rafRef.current = requestAnimationFrame(animate);
      };
      rafRef.current = requestAnimationFrame(animate);

      const handleResize = () => {
        if (disposed) return;
        renderer.setSize(window.innerWidth, window.innerHeight);
        uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
      };

      const handleMouseMove = (e: MouseEvent) => {
        mouseRef.current.x = e.clientX / window.innerWidth;
        mouseRef.current.y = 1 - e.clientY / window.innerHeight;
      };

      window.addEventListener('resize', handleResize);
      window.addEventListener('mousemove', handleMouseMove);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafRef.current);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('mousemove', handleMouseMove);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglFailed(true);
    }
  }, [roomId, color1, color2]);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 z-[-1]"
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${colors[0]}40 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, ${colors[1]}30 0%, transparent 50%), #0D0B0E`,
        }}
      />
    );
  }

  return <div ref={containerRef} className="fixed inset-0 z-[-1]" />;
};

// Interactive Object wrapper
const RoomObject: React.FC<{
  position: React.CSSProperties;
  tooltip: string;
  onInteract: () => void;
  children: React.ReactNode;
  delay?: number;
}> = ({ position, tooltip, onInteract, children, delay = 0 }) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 800 + delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className="absolute z-10 cursor-pointer"
      style={{
        ...position,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `all 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onInteract}
    >
      {children}
      {hovered && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-data text-[10px] text-smoke whitespace-nowrap bg-velvet/80 px-2 py-1 backdrop-blur-sm">
          {tooltip}
        </div>
      )}
    </div>
  );
};

// Room 104 - Midnight Jazz Suite Objects
const JazzObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();

  const handlePainting = () => {
    playSFX('click');
    onSecret('"Every room holds a secret. Find the others."');
  };

  return (
    <>
      {/* Rotary Telephone */}
      <RoomObject position={{ left: '10%', bottom: '20%' }} tooltip="Dial a number" onInteract={() => onOpenGame('phone')} delay={0}>
        <div className="relative w-[100px] h-[90px]">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-10 rounded-xl rounded-b-sm" style={{ background: 'linear-gradient(180deg, #2A2A2A 0%, #1A1A1A 100%)' }} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-6">
            <div className="w-full h-3 rounded-t-full border-2 border-b-0 border-[#C0C0C0]" />
            <div className="w-full h-3 border-t border-[#C0C0C0]" />
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#0D0D0D] border border-[#333] flex items-center justify-center">
            <div className="w-1 h-1 bg-white rounded-full" />
          </div>
          <svg className="absolute top-4 left-1/2 -translate-x-1/2 w-8 h-6" viewBox="0 0 30 20">
            <path d="M5,0 Q15,20 25,0" stroke="#1A1A1A" strokeWidth="2" fill="none" />
          </svg>
        </div>
      </RoomObject>

      {/* Record Player */}
      <RoomObject position={{ right: '15%', bottom: '25%' }} tooltip="Tune Turntable" onInteract={() => onOpenGame('record')} delay={200}>
        <div className="relative w-[100px] h-[80px]">
          <div className="absolute inset-0 rounded-sm" style={{ background: 'linear-gradient(180deg, #2A2A2A 0%, #1A1A1A 100%)', border: '2px solid #4A3520' }} />
          <div className="absolute top-2 left-2 w-14 h-14 rounded-full bg-[#1A1A1A] border border-[#333]">
            <div className="absolute inset-3 rounded-full border border-[#333]/50" />
          </div>
          <div className="absolute top-2 right-3 w-0.5 h-10 bg-[#C0C0C0] origin-top" />
          <div className="absolute bottom-1 right-2 w-2 h-2 rounded-full bg-[#C0C0C0]" />
        </div>
      </RoomObject>

      {/* Painting */}
      <RoomObject position={{ right: '20%', top: '15%' }} tooltip="Examine the art" onInteract={handlePainting} delay={400}>
        <div className="relative w-[80px] h-[110px]">
          <div className="absolute inset-0" style={{ border: '6px solid #5C4033', boxShadow: 'inset 0 0 0 2px #C9A84C, inset 0 0 0 6px #F5F0E6' }}>
            <div className="absolute inset-[8px] bg-noir overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-full h-full opacity-60">
                <path d="M10,50 Q30,20 50,50 T90,50" stroke="#9B6BFF" strokeWidth="1" fill="none" />
                <circle cx="30" cy="30" r="8" fill="#1A0A2E" opacity="0.5" />
              </svg>
            </div>
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 brass-metallic px-1.5 py-0.5">
            <span className="font-data text-[6px] text-noir">No. 104</span>
          </div>
        </div>
      </RoomObject>
    </>
  );
};

// Room 077 - Casino Objects
const CasinoObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();

  const handleChips = () => {
    playSFX('key');
    onSecret('A tall stack of gold casino chips. Try placing them on Lucky 7 at the table.');
  };

  return (
    <>
      {/* Roulette Wheel */}
      <RoomObject position={{ left: '50%', bottom: '10%', transform: 'translateX(-50%)' }} tooltip="Play Roulette" onInteract={() => onOpenGame('roulette')} delay={0}>
        <div className="relative w-[120px] h-[120px]">
          <div className="w-full h-full rounded-full border-4 border-[#C0C0C0] relative overflow-hidden" style={{ background: 'conic-gradient(from 0deg, #D42424 0deg, #1A1A1A 180deg, #D42424 360deg)' }}>
            <div className="absolute inset-6 rounded-full brass-metallic flex items-center justify-center">
              <span className="text-noir text-lg">◆</span>
            </div>
          </div>
        </div>
      </RoomObject>

      {/* Cocktail */}
      <RoomObject position={{ right: '15%', bottom: '15%' }} tooltip="Mix a drink" onInteract={() => onOpenGame('cocktail')} delay={200}>
        <div className="relative w-[30px] h-[70px]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0" style={{ borderLeft: '15px solid transparent', borderRight: '15px solid transparent', borderBottom: '30px solid rgba(232, 145, 58, 0.2)' }} />
          <div className="absolute top-[30px] left-1/2 -translate-x-1/2 w-0.5 h-6 bg-[#C0C0C0]/40" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-1 rounded-full bg-[#C0C0C0]/30" />
        </div>
      </RoomObject>

      {/* Poker Chips */}
      <RoomObject position={{ left: '12%', bottom: '18%' }} tooltip="Check chips" onInteract={handleChips} delay={400}>
        <div className="relative w-[50px] h-[40px]">
          {['#D42424', '#2E8B2E', '#1A1A1A'].map((color, i) => (
            <div
              key={i}
              className="absolute w-10 h-3 rounded-full border"
              style={{
                bottom: i * 6,
                left: (i % 2) * 3,
                background: color,
                borderColor: 'rgba(255,255,255,0.3)',
              }}
            />
          ))}
        </div>
      </RoomObject>
    </>
  );
};

// Room 303 - Smoke Lounge Objects
const SmokeObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();

  const handleIncense = () => {
    playSFX('bell');
    onSecret('The sweet aroma of sandalwood fills the space, mixing with the rose haze.');
  };

  const handleMirror = () => {
    onSecret('The mirror shows a reflection of a lounge. A card lies behind the frame.');
  };

  return (
    <>
      {/* Incense Burner */}
      <RoomObject position={{ left: '50%', bottom: '8%', transform: 'translateX(-50%)' }} tooltip="Burn Incense" onInteract={handleIncense} delay={0}>
        <div className="relative w-[50px] h-[60px]">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-4 rounded-b-full brass-metallic" />
          <div className="absolute bottom-3 left-1/2 w-0.5 h-12 bg-[#8B7355]" />
          <div className="absolute top-1 left-[55%] w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(232, 145, 58, 0.8)', boxShadow: '0 0 8px rgba(232, 145, 58, 0.6)' }} />
        </div>
      </RoomObject>

      {/* Mirror */}
      <RoomObject position={{ right: '15%', top: '12%' }} tooltip="Look closer" onInteract={handleMirror} delay={200}>
        <div className="relative w-[60px] h-[90px]">
          <div className="absolute inset-0" style={{ border: '4px solid #5C4033', boxShadow: 'inset 0 0 0 2px #C9A84C' }}>
            <div className="absolute inset-[6px] bg-[#1A1318]" />
          </div>
        </div>
      </RoomObject>

      {/* Crystal Ball */}
      <RoomObject position={{ left: '18%', bottom: '20%' }} tooltip="Seek fortune" onInteract={() => onOpenGame('tarot')} delay={400}>
        <div className="relative w-[50px] h-[60px]">
          <div className="w-10 h-10 rounded-full mx-auto relative overflow-hidden" style={{
            background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.2) 0%, transparent 30%), radial-gradient(circle at 50% 50%, rgba(155,107,255,0.15) 0%, rgba(26,19,24,0.6) 100%)',
          }} />
          <div className="w-6 h-2 brass-metallic mx-auto mt-0.5 rounded-sm" />
        </div>
      </RoomObject>
    </>
  );
};

// Room 212 - Palm Garden Objects
const PalmObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const handleRain = () => {
    onSecret('The tropical raindrops drum softly against the glass above.');
  };

  const handleChair = () => {
    onSecret('The Palm Garden Suite — Miami Beachfront.');
  };

  return (
    <>
      {/* Rain Glass */}
      <RoomObject position={{ left: '50%', top: '5%', transform: 'translateX(-50%)' }} tooltip="Touch rain" onInteract={handleRain} delay={0}>
        <div className="w-[250px] h-[60px] bg-mint/[0.03] border border-mint/10 rounded-sm" />
      </RoomObject>

      {/* Wicker Chair */}
      <RoomObject position={{ right: '12%', bottom: '15%' }} tooltip="Take a seat" onInteract={handleChair} delay={200}>
        <div className="relative w-[80px] h-[100px]">
          <div className="absolute top-0 left-0 right-0 h-20 rounded-t-full border-2 border-brass" />
          <div className="absolute bottom-4 left-4 right-4 h-3 bg-[#5C4A3A]" />
        </div>
      </RoomObject>

      {/* Shell Collection */}
      <RoomObject position={{ left: '15%', bottom: '20%' }} tooltip="Listen to shells" onInteract={() => onOpenGame('shells')} delay={400}>
        <div className="relative w-[70px] h-[40px]">
          <div className="absolute bottom-0 left-0 right-0 h-1.5" style={{ background: 'linear-gradient(90deg, #C9A84C, #A08030)' }} />
          <div className="absolute bottom-1.5 left-2 w-5 h-4 rounded-full bg-parchment/10" />
          <div className="absolute bottom-1.5 left-8 w-4 h-3.5 rounded-t-full bg-parchment/10" />
        </div>
      </RoomObject>
    </>
  );
};

// Room 418 - Neon Dream Arcade Objects
const ArcadeObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();
  const [themeIndex, setThemeIndex] = useState(0);
  const themes = ['Vaporwave', 'Synthwave', 'Cyberpunk'];

  const handleSign = () => {
    playSFX('click');
    const nextIdx = (themeIndex + 1) % themes.length;
    setThemeIndex(nextIdx);
    onSecret(`Cabinet Theme shifted to ${themes[nextIdx]}`);
  };

  const handlePoster = () => {
    playSFX('click');
    onSecret('"High Score champions of 1974 are immortalized on the wall."');
  };

  return (
    <>
      {/* Arcade Cabinet */}
      <RoomObject position={{ left: '40%', bottom: '15%' }} tooltip="Play Arcade Game" onInteract={() => onOpenGame('arcade')} delay={0}>
        <div className="relative w-[110px] h-[160px] bg-[#1a0f26] border-4 border-[#FF007F] shadow-deep flex flex-col justify-between p-2 rounded-t-xl"
          style={{ boxShadow: '0 0 25px rgba(255, 0, 127, 0.4), inset 0 0 15px rgba(0,0,0,0.5)' }}>
          <div className="h-6 bg-[#0D0D15] border border-[#7DD3C0] flex items-center justify-center">
            <span className="font-data text-[8px] text-[#7DD3C0] font-bold tracking-widest uppercase animate-pulse">ECLIPSE</span>
          </div>
          <div className="flex-1 bg-noir border border-[#FF007F] my-2 relative overflow-hidden flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-transparent via-[#FF007F]/20 to-transparent animate-ping" />
            <span className="font-data text-[6px] text-pink-400 absolute">INSERT COIN</span>
          </div>
          <div className="h-7 bg-[#2E0854] border-t border-[#FF007F] flex items-center justify-around px-2">
            <div className="w-3 h-3 rounded-full bg-red-650" />
            <div className="w-1.5 h-4 bg-zinc-400 rounded-sm" />
          </div>
        </div>
      </RoomObject>

      {/* Neon Poster */}
      <RoomObject position={{ right: '15%', top: '15%' }} tooltip="Examine poster" onInteract={handlePoster} delay={200}>
        <div className="relative w-[80px] h-[110px]" style={{ border: '4px solid #FF007F', boxShadow: '0 0 15px rgba(255, 0, 127, 0.3)' }}>
          <div className="absolute inset-0 bg-[#0D0B0E] flex flex-col items-center justify-center p-2 text-center">
            <span className="font-display text-[8px] text-[#7DD3C0] font-bold">ARCADE</span>
            <span className="font-data text-[6px] text-[#FF007F] mt-1">HIGH SCORES</span>
            <div className="w-8 h-0.5 bg-brass/30 my-1" />
            <span className="font-data text-[5px] text-mauve">1. KEV - 99999</span>
            <span className="font-data text-[5px] text-mauve">2. ANTG - 84000</span>
          </div>
        </div>
      </RoomObject>

      {/* Theme Changer */}
      <RoomObject position={{ left: '12%', bottom: '25%' }} tooltip="Toggle Neon Theme" onInteract={handleSign} delay={400}>
        <div className="relative w-[60px] h-[60px] rounded-full border-2 border-dashed border-[#7DD3C0] flex items-center justify-center bg-noir/60 hover:bg-[#7DD3C0]/10 transition-colors">
          <span className="font-data text-[6px] text-[#7DD3C0] text-center uppercase tracking-wider font-semibold">
            {themes[themeIndex]}
          </span>
        </div>
      </RoomObject>
    </>
  );
};

// Room 101 - Writer's Sanctuary Objects
const WriterObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleDrawer = () => {
    playSFX('key');
    setDrawerOpen(!drawerOpen);
    if (!drawerOpen) {
      onSecret('Inside the drawer, you find a postcard from 1974 containing clues.');
    }
  };

  const handleBooks = () => {
    playSFX('click');
    onSecret('"The bookshelf is filled with leather-bound novels. The pages smell of cedar and ink."');
  };

  return (
    <>
      {/* Typewriter on desk */}
      <RoomObject position={{ left: '45%', bottom: '15%', transform: 'translateX(-50%)' }} tooltip="Write on Typewriter" onInteract={() => onOpenGame('typewriter')} delay={0}>
        <div className="relative w-[110px] h-[80px]">
          <div className="absolute -bottom-6 -left-4 -right-4 h-6 wood-grain shadow-md rounded-sm border-t border-brass/15" />
          <div className="absolute inset-0 bg-zinc-850 rounded-sm border-2 border-zinc-900 shadow-deep flex flex-col justify-between p-1">
            <div className="h-3 bg-zinc-650 border border-zinc-700 rounded-sm flex items-center justify-between px-2">
              <div className="w-8 h-1 bg-[#F5F0E6] rounded-sm" />
            </div>
            <div className="flex-1 grid grid-cols-5 gap-0.5 mt-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full bg-zinc-950 border border-zinc-750" />
              ))}
            </div>
          </div>
        </div>
      </RoomObject>

      {/* Desk Drawer */}
      <RoomObject position={{ left: '15%', bottom: '15%' }} tooltip={drawerOpen ? "Close Drawer" : "Open Drawer"} onInteract={handleDrawer} delay={200}>
        <div className="relative w-[70px] h-[40px] wood-grain border border-brass/25 rounded-sm shadow-md">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-2 bg-brass rounded-sm border border-noir/20" />
          {drawerOpen && (
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-velvet/90 border border-mauve/20 p-2 font-data text-[7px] text-smoke whitespace-nowrap z-20">
              Postcard: "Dial 101 to speak."
            </div>
          )}
        </div>
      </RoomObject>

      {/* Bookshelf */}
      <RoomObject position={{ right: '15%', top: '12%' }} tooltip="Examine bookshelf" onInteract={handleBooks} delay={400}>
        <div className="relative w-[80px] h-[120px] bg-[#221710] border-4 border-[#130B07] p-2 flex flex-col justify-between shadow-inner">
          {[0, 1, 2].map(shelf => (
            <div key={shelf} className="flex-1 border-b border-[#130B07] flex items-end gap-0.5 px-0.5 pb-0.5">
              {Array.from({ length: 4 + shelf }).map((_, book) => (
                <div
                  key={book}
                  className="w-2 rounded-t-sm"
                  style={{
                    height: `${20 + Math.random() * 12}px`,
                    background: ['#3D1F1F', '#6B4E5A', '#A08030', '#1A1318'][book % 4],
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </RoomObject>
    </>
  );
};

// Room 205 - Archives Objects
const ArchivesObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMap = () => {
    playSFX('click');
    onSecret('The vintage Florida map has coordinates circled in red grease pencil. Code marked in margins: ECLIPSE-MAP-FL.');
  };

  const handleDrawer = () => {
    playSFX('key');
    setDrawerOpen(!drawerOpen);
    if (!drawerOpen) {
      onSecret('A folder labeled CONCIERGE CODES. A handwritten note: Dial 911 for help, dial 000 for midnight.');
    }
  };

  return (
    <>
      {/* Filing Cabinet */}
      <RoomObject position={{ left: '45%', bottom: '15%', transform: 'translateX(-50%)' }} tooltip="Search Filing Cabinet" onInteract={() => onOpenGame('typewriter')} delay={0}>
        <div className="relative w-[100px] h-[140px] bg-zinc-800 border-4 border-zinc-900 rounded-sm shadow-deep flex flex-col justify-around p-2">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-8 border-b border-zinc-950 flex items-center justify-center relative">
              <div className="w-8 h-2 bg-zinc-950 rounded-sm" />
              <div className="absolute top-1 left-2 w-3 h-1 bg-brass/20" />
            </div>
          ))}
        </div>
      </RoomObject>

      {/* Florida Map */}
      <RoomObject position={{ right: '15%', top: '15%' }} tooltip="Examine Florida Map" onInteract={handleMap} delay={200}>
        <div className="relative w-[110px] h-[80px] bg-amber-100/10 border-2 border-brass/35 p-1 rounded-sm shadow-md">
          <div className="absolute inset-1 border border-brass/10 overflow-hidden opacity-80 flex flex-col justify-between p-1">
            <span className="font-data text-[5px] text-brass">FLORIDA 1974</span>
            <div className="w-5 h-5 rounded-full border border-dashed border-red-500 mx-auto" />
          </div>
        </div>
      </RoomObject>

      {/* Drawer */}
      <RoomObject position={{ left: '15%', bottom: '20%' }} tooltip={drawerOpen ? "Close Drawer" : "Read Drawer Notes"} onInteract={handleDrawer} delay={400}>
        <div className="relative w-[70px] h-[45px] wood-grain border border-brass/25 rounded-sm shadow-md">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-2 bg-brass rounded-sm" />
          {drawerOpen && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-velvet/95 border border-mauve/30 p-2 font-data text-[7px] text-smoke whitespace-nowrap z-20">
              Notes: "Dial 911 for desk, 000 for midnight."
            </div>
          )}
        </div>
      </RoomObject>
    </>
  );
};

// Room 044 - Cinema Objects
const CinemaObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();

  const handleScreen = () => {
    playSFX('click');
    onSecret('The looping screen shows a starlet walking into the waves holding a letter. Wax seal code is ECLIPSE-STAR-44.');
  };

  const handleSeat = () => {
    playSFX('key');
    onSecret('You search the plush seat cushion and find a loose coin. Under it, a scrawl: Dial 044 for connection.');
  };

  return (
    <>
      {/* 16mm Projector */}
      <RoomObject position={{ left: '15%', bottom: '15%' }} tooltip="Align Projector Speed" onInteract={() => onOpenGame('record')} delay={0}>
        <div className="relative w-[90px] h-[100px] bg-zinc-900 border-2 border-zinc-800 rounded-md p-2 flex flex-col justify-between shadow-deep">
          <div className="flex justify-around">
            <div className="w-8 h-8 rounded-full border border-zinc-750 flex items-center justify-center animate-spin" style={{ animationDuration: '4s' }}>
              <div className="w-1 h-6 bg-zinc-650" />
            </div>
            <div className="w-8 h-8 rounded-full border border-zinc-750 flex items-center justify-center animate-spin" style={{ animationDuration: '3s' }}>
              <div className="w-1 h-6 bg-zinc-650" />
            </div>
          </div>
          <div className="h-6 bg-brass/10 border border-brass/20 rounded-sm" />
        </div>
      </RoomObject>

      {/* Screen */}
      <RoomObject position={{ left: '50%', top: '12%', transform: 'translateX(-50%)' }} tooltip="Examine Film Loop" onInteract={handleScreen} delay={200}>
        <div className="w-[280px] h-[120px] bg-zinc-950 border-4 border-zinc-800 rounded-sm shadow-deep flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-2 bg-gradient-to-tr from-rose-500/5 to-purple-500/10 animate-pulse" />
          <span className="font-display text-[9px] text-mauve/45 tracking-[0.25em] animate-pulse">16MM ARCHIVE LOOP</span>
        </div>
      </RoomObject>

      {/* Theater Seat */}
      <RoomObject position={{ right: '15%', bottom: '15%' }} tooltip="Search Seat Cushions" onInteract={handleSeat} delay={400}>
        <div className="relative w-[70px] h-[80px]">
          <div className="absolute bottom-0 inset-x-1 h-14 bg-red-800 rounded-t-lg border-2 border-zinc-950" />
          <div className="absolute top-2 inset-x-2 h-10 bg-red-700 rounded-t-md border-t border-red-900" />
        </div>
      </RoomObject>
    </>
  );
};

// Room 110 - Alchemist Objects
const AlchemistObjects: React.FC<{
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ onSecret, onOpenGame }) => {
  const { playSFX } = useAudio();

  const handleScroll = () => {
    playSFX('click');
    onSecret('An ancient scroll describes transmuting base metals: One part sulfur, two parts mercury, one part salt yields the golden code: ECLIPSE-GOLD-7.');
  };

  return (
    <>
      {/* Alchemical Retort */}
      <RoomObject position={{ left: '45%', bottom: '15%', transform: 'translateX(-50%)' }} tooltip="Mix Alchemical Potion" onInteract={() => onOpenGame('cocktail')} delay={0}>
        <div className="relative w-[85px] h-[100px] flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center relative shadow-inner">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/35 animate-pulse" />
          </div>
          <div className="w-2 h-10 bg-zinc-700 mt-0.5 rounded-sm" />
          <div className="w-16 h-1.5 bg-zinc-900 rounded-full" />
        </div>
      </RoomObject>

      {/* Alchemical scrolls */}
      <RoomObject position={{ right: '18%', bottom: '20%' }} tooltip="Read Alchemical Scrolls" onInteract={handleScroll} delay={200}>
        <div className="relative w-[65px] h-[55px]">
          <div className="absolute inset-0 bg-[#E3DAC9]/20 border border-brass/35 rounded-sm shadow-md origin-bottom rotate-6" />
          <div className="absolute inset-1 bg-[#E3DAC9]/15 border border-brass/20 rounded-sm shadow-sm origin-bottom -rotate-3 flex flex-col justify-around p-1">
            <div className="h-0.5 w-8 bg-brass/35" />
            <div className="h-0.5 w-10 bg-brass/35" />
            <div className="h-0.5 w-6 bg-brass/35" />
          </div>
        </div>
      </RoomObject>

      {/* Copper coils */}
      <RoomObject position={{ left: '12%', bottom: '22%' }} tooltip="Adjust Coil Pressure" onInteract={() => onOpenGame('shells')} delay={400}>
        <div className="relative w-[60px] h-[95px] flex flex-col items-center justify-between">
          <div className="w-8 h-12 bg-amber-800/10 border border-amber-800/40 rounded-sm flex flex-col justify-around py-1">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-1 bg-amber-800/50 w-full" />
            ))}
          </div>
          <div className="w-6 h-6 rounded-full bg-zinc-800 border-2 border-brass flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-brass" />
          </div>
        </div>
      </RoomObject>
    </>
  );
};

// Penthouse Objects
const PenthouseObjects: React.FC<{ onSecret: (msg: string) => void }> = ({ onSecret }) => {
  const { playSFX } = useAudio();
  const [lightScene, setLightScene] = useState(0);

  const handleChandelier = () => {
    playSFX('click');
    setLightScene(s => (s + 1) % 5);
    const msgs = [
      'The Penthouse shines for its owner.',
      'Cool blue lighting...',
      'Romantic pink...',
      'Midnight dim...',
      'The Penthouse lights adjust.',
    ];
    onSecret(msgs[lightScene]);
  };

  return (
    <>
      <RoomObject position={{ left: '50%', top: '5%', transform: 'translateX(-50%)' }} tooltip="Adjust lights" onInteract={handleChandelier} delay={0}>
        <div className="relative w-[100px] h-[80px]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-8 brass-metallic" />
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full brass-metallic flex items-center justify-center">
            <span className="text-[8px] text-noir">◆</span>
          </div>
        </div>
      </RoomObject>
    </>
  );
};

// Room Objects Router
const RoomObjects: React.FC<{
  roomId: string;
  onSecret: (msg: string) => void;
  onOpenGame: (game: 'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter') => void;
}> = ({ roomId, onSecret, onOpenGame }) => {
  switch (roomId) {
    case '104': return <JazzObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '077': return <CasinoObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '303': return <SmokeObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '212': return <PalmObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '418': return <ArcadeObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '101': return <WriterObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '205': return <ArchivesObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '044': return <CinemaObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '110': return <AlchemistObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
    case '001': return <PenthouseObjects onSecret={onSecret} />;
    default: return <JazzObjects onSecret={onSecret} onOpenGame={onOpenGame} />;
  }
};

// Main Room Page
const Room: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { playSoundscape, playSFX } = useAudio();
  const { showToast } = useToast();
  const [infoOpen, setInfoOpen] = useState(false);
  const [secretsFound, setSecretsFound] = useState(0);
  const [activeGame, setActiveGame] = useState<'record' | 'phone' | 'roulette' | 'cocktail' | 'tarot' | 'shells' | 'arcade' | 'typewriter' | null>(null);
  const [showIllustration, setShowIllustration] = useState(false);

  const room = ROOMS.find(r => r.id === roomId) || ROOMS[0];
  const secrets = getSecrets();
  const roomSecrets = secrets.progress[room.id]?.found.length || 0;

  useEffect(() => {
    playSoundscape(room.soundscape as any);
    return () => { playSoundscape('none'); };
  }, [room.soundscape, playSoundscape]);

  const handleSecret = useCallback((msg: string) => {
    showToast(msg);
    playSFX('secret');
    const newCount = secretsFound + 1;
    setSecretsFound(newCount);
    if (roomId) {
      addSecret(roomId, Math.min(newCount - 1, 2));
    }
  }, [showToast, playSFX, secretsFound, roomId]);

  const handleLeave = useCallback(() => {
    playSoundscape('none');
    navigate('/lobby');
  }, [navigate, playSoundscape]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleLeave();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleLeave]);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden">
      {/* WebGL Shader Background */}
      <WebGLBackground roomId={room.id} colors={room.shaderColors} />

      {/* CRT Overlay */}
      <div className="crt-overlay" />

      {/* Vignette */}
      <div className="room-vignette" />

      {/* Navigation */}
      <Navigation />

      {/* Room Title */}
      <div className="absolute top-16 left-4 md:left-8 z-10">
        <p className="font-data text-sm" style={{ color: room.tagColor }}>Room {room.number}</p>
        <h2 className="font-display text-2xl md:text-3xl text-parchment text-shadow-neon-pink">{room.name}</h2>
      </div>

      {/* Leave Room */}
      <button
        onClick={handleLeave}
        className="absolute top-16 right-4 md:right-8 z-10 font-data text-[11px] text-smoke/60 hover:text-smoke hover:-translate-x-1 transition-all"
      >
        ← Leave Room
      </button>

      {/* Interactive Objects */}
      <RoomObjects roomId={room.id} onSecret={handleSecret} onOpenGame={setActiveGame} />

      {/* Framed Polaroid of the Room */}
      <div
        className="absolute left-8 bottom-16 z-10 group cursor-pointer"
        onClick={() => { setShowIllustration(true); playSFX('click'); }}
      >
        <div className="bg-parchment p-1.5 pb-5 border border-mauve/25 shadow-deep -rotate-3 hover:rotate-0 transition-transform w-[75px] h-[95px] flex flex-col">
          <img
            src={`/images/room_${room.id}.png`}
            alt={room.name}
            className="w-full h-[70px] object-cover filter sepia-[0.15]"
          />
          <span className="font-data text-[5px] text-mahogany text-center mt-1 font-bold">Room {room.number}</span>
        </div>
        <span className="font-data text-[8px] text-brass uppercase opacity-0 group-hover:opacity-100 transition-opacity block mt-2 text-center">Examine Polaroid</span>
      </div>

      {/* Expanded Illustration modal */}
      {showIllustration && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center" onClick={() => setShowIllustration(false)}>
          <div className="absolute inset-0 bg-noir/90 backdrop-blur-sm" />
          <div className="relative max-w-[500px] w-[90vw] bg-parchment p-4 pb-12 shadow-deep flex flex-col items-center rotate-1" onClick={e => e.stopPropagation()}>
            <img
              src={`/images/room_${room.id}.png`}
              alt={room.name}
              className="w-full h-auto max-h-[65vh] object-contain border border-mauve/20"
            />
            <h4 className="font-display text-lg text-mahogany mt-4 font-bold">{room.name}</h4>
            <p className="font-data text-xs text-mauve mt-1">Hotel Eclipse — Vintage Polaroid Archive</p>
            <button
              onClick={() => setShowIllustration(false)}
              className="absolute top-2 right-2 text-mahogany hover:text-dusty-rose text-lg font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Room Info Panel */}
      <div className="absolute bottom-4 left-4 z-10">
        <button
          onClick={() => setInfoOpen(!infoOpen)}
          className="font-data text-[9px] text-mauve hover:text-smoke uppercase tracking-wider transition-colors"
        >
          {infoOpen ? 'Close' : 'About this room'}
        </button>
        {infoOpen && (
          <div className="mt-2 w-[200px] bg-velvet/90 backdrop-blur-sm border border-mauve/20 p-3 animate-in fade-in">
            <p className="font-body text-xs text-smoke/80 leading-relaxed">{room.description}</p>
            <p className="font-data text-[10px] text-dusty-rose mt-2">Secrets found: {roomSecrets}/3</p>
          </div>
        )}
      </div>

      {/* Mini-Games Modals */}
      {activeGame === 'record' && (
        <RecordPlayerGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'phone' && (
        <RotaryPhoneGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'roulette' && (
        <RouletteGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'cocktail' && (
        <CocktailMixer onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'tarot' && (
        <TarotGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'shells' && (
        <SimonSaysShells onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'arcade' && (
        <ArcadeGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
      {activeGame === 'typewriter' && (
        <TypewriterGame onClose={() => setActiveGame(null)} onUnlock={handleSecret} />
      )}
    </div>
  );
};

export default Room;

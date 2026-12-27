import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { useFrame, type GroupProps } from "@react-three/fiber";
import * as THREE from "three";
import { APPLE_DARK, APPLE_LIGHT, CARD_FACE, NEXT_DARK, NEXT_LIGHT, NODE_DARK, NODE_HEX, NODE_LIGHT, once, shapesOf, TS_DARK, TS_LIGHT } from "./heroSymbolFaces";

// three.js materials take literal colors. These come from the golden portrait.
const OUTLINE = "#5a2d0c";
const OUTLINE_PX = 3;

const VERT = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Two flat tones and a hard highlight, so the models read as illustration beside the portrait.
const FRAG = /* glsl */ `
  uniform vec3 uLit; uniform vec3 uShade; uniform float uGloss;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vec3(-0.45, 0.75, 0.6));
    vec3 color = mix(uShade, uLit, smoothstep(-0.04, 0.04, dot(n, l)));
    float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 90.0);
    color = mix(color, vec3(1.0), smoothstep(0.45, 0.5, spec) * uGloss);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const tone = (lit: string, shade: string, gloss = 1) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uLit: { value: new THREE.Color(lit) },
      uShade: { value: new THREE.Color(shade) },
      uGloss: { value: gloss },
    },
  });

const CREAM = tone("#fdf0ca", "#e7b566");
const GOLD = tone("#f7b538", "#c98f2e");
const OCHRE = tone("#d78d34", "#a8651c");
const WHITE = tone("#fdffff", "#efd29a");
const BROWN = tone("#6b3a14", "#4a230a", 0);

/** Width of one model unit on screen, so every outline comes out the same pixel width. */
export const ModelPixels = createContext(200);

const EDGE_VERT = /* glsl */ `
  uniform float uThickness;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uThickness, 1.0);
  }
`;

const EDGE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * Averages the normals of all faces that meet in a point and lean less than `angle` away from each other. The same sums as in drei's
 * RoundedBox and Outlines, which work them out again for every copy of a shape and look each point up by a text.
 */
function creased(geometry: THREE.BufferGeometry, angle: number) {
  const result = geometry.index ? geometry.toNonIndexed() : geometry;
  const at = result.getAttribute("position").array;
  const corners = at.length / 3;
  const least = Math.cos(angle);
  const cells = new Map<number, number[]>();
  const cellOf: number[][] = [];
  const faces = new Float64Array(corners);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cell = (v: number) => Math.trunc(v * (1 + 1e-10) * 1e2) + 1024;
  for (let i = 0; i < corners; i += 3) {
    b.fromArray(at, i * 3 + 3);
    c.fromArray(at, i * 3 + 6).sub(b);
    a.fromArray(at, i * 3).sub(b);
    c.cross(a).normalize().toArray(faces, i);
    for (let n = i; n < i + 3; n++) {
      const key = (cell(at[n * 3]) * 2048 + cell(at[n * 3 + 1])) * 2048 + cell(at[n * 3 + 2]);
      let meet = cells.get(key);
      if (!meet) cells.set(key, (meet = []));
      meet.push(i);
      cellOf.push(meet);
    }
  }
  const normals = new Float32Array(at.length);
  for (let n = 0; n < corners; n++) {
    const own = n - (n % 3);
    a.set(0, 0, 0);
    for (const other of cellOf[n]) {
      if (faces[own] * faces[other] + faces[own + 1] * faces[other + 1] + faces[own + 2] * faces[other + 2] > least) {
        a.x += faces[other];
        a.y += faces[other + 1];
        a.z += faces[other + 2];
      }
    }
    a.normalize().toArray(normals, n * 3);
  }
  result.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  return result;
}

type Shape = { body: THREE.BufferGeometry; edge: THREE.BufferGeometry };

/** A shape and the smoothed copy that its outline swells from. */
const edged = (body: THREE.BufferGeometry): Shape => ({ body, edge: creased(body, Math.PI) });

/** One solid in one tone, with its outline: the back of a slightly swollen copy. */
const Solid = ({ shape, material, children, ...place }: GroupProps & { shape: Shape; material: THREE.Material; children?: ReactNode }) => {
  const pixels = useContext(ModelPixels);
  const outline = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EDGE_VERT,
        fragmentShader: EDGE_FRAG,
        side: THREE.BackSide,
        uniforms: { uThickness: { value: OUTLINE_PX / pixels }, uColor: { value: new THREE.Color(OUTLINE) } },
      }),
    [pixels]
  );
  return (
    <group {...place}>
      <mesh geometry={shape.body} material={material} />
      <mesh geometry={shape.edge} material={outline} />
      {children}
    </group>
  );
};

/** SVG runs y-down and three.js y-up: mirror the mesh and swap each triangle's winding to keep it solid. */
function mirrorY(geometry: THREE.BufferGeometry) {
  ["position", "normal", "uv"].forEach((name) => {
    const attr = geometry.getAttribute(name);
    const { array, itemSize } = attr;
    const data = array as Float32Array;
    for (let tri = 0; tri < attr.count; tri += 3) {
      for (let c = 0; c < itemSize; c++) {
        const a = (tri + 1) * itemSize + c;
        const b = (tri + 2) * itemSize + c;
        [data[a], data[b]] = [data[b], data[a]];
      }
    }
    if (name !== "uv") for (let v = 0; v < attr.count; v++) data[v * itemSize + 1] *= -1;
  });
  return geometry;
}

/** Extrudes SVG shapes into one unit-sized solid. `span` is how many SVG units equal one model unit. */
function solid(shapes: THREE.Shape[], span: number, center: [number, number], depth: number, bevel = 0.012): Shape {
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: depth * span,
    bevelEnabled: bevel > 0,
    bevelSize: bevel * span,
    bevelThickness: bevel * span,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geometry.translate(-center[0], -center[1], (-depth * span) / 2);
  geometry.scale(1 / span, 1 / span, 1 / span);
  // The body is lit with the smoothed normals too.
  const body = creased(mirrorY(geometry), Math.PI);
  return { body, edge: body };
}

const CORNER = 0.00001;

/** A box with rounded edges, centred: drei's RoundedBox. */
function roundedBox(width: number, height: number, depth: number, radius: number): Shape {
  const shape = new THREE.Shape();
  const r = radius - CORNER;
  shape.absarc(CORNER, CORNER, CORNER, -Math.PI / 2, -Math.PI, true);
  shape.absarc(CORNER, height - r * 2, CORNER, Math.PI, Math.PI / 2, true);
  shape.absarc(width - r * 2, height - r * 2, CORNER, Math.PI / 2, 0, true);
  shape.absarc(width - r * 2, CORNER, CORNER, 0, -Math.PI / 2, true);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: depth - radius * 2, bevelEnabled: true, bevelSegments: 8, steps: 1, bevelSize: radius - CORNER, bevelThickness: radius, curveSegments: 4 });
  const body = creased(geometry.center(), 0.4);
  return { body, edge: body };
}

const CARD_DEPTH = 0.05;

const FLAME = ["M3.89 15.672L6.255.461A.542.542 0 017.27.288l2.543 4.771z", "M20.684 19.364l-2.25-14a.54.54 0 00-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 001.588 0z", "M14.3 7.147l-1.82-3.482a.542.542 0 00-.96 0L3.53 17.984z"];

const SHAPE = {
  hex: once(() => solid(shapesOf(NODE_HEX), 24, [12, 12], 0.38, 0.02)),
  flame: once(() => FLAME.map((d) => solid(shapesOf(d), 24, [12, 12], 0.16, 0.012))),
  ring: once(() => edged(new THREE.TorusGeometry(0.5, 0.032, 16, 96))),
  core: once(() => edged(new THREE.SphereGeometry(0.105, 32, 24))),
  tile: once(() => roundedBox(1, 1, 0.06, 0.028)),
  coin: once(() => edged(new THREE.CylinderGeometry(0.5, 0.5, 0.09, 64))),
  head: once(() => edged(new THREE.SphereGeometry(0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))),
  antenna: once(() => edged(new THREE.CapsuleGeometry(0.02, 0.15, 6, 10))),
  torso: once(() => roundedBox(0.72, 0.56, 0.5, 0.08)),
  arm: once(() => edged(new THREE.CapsuleGeometry(0.075, 0.32, 8, 20))),
  leg: once(() => edged(new THREE.CapsuleGeometry(0.08, 0.2, 8, 20))),
  card: once(() => roundedBox(0.74, 1, CARD_DEPTH, 0.024)),
};

/** Printed faces on both sides of a body. `first` shows at rest, `second` once pressed. */
const TwoFaces = ({ first, second, size, z }: { first: THREE.Material; second: THREE.Material; size: [number, number]; z: number }) => (
  <>
    <mesh position={[0, 0, z]} material={first}>
      <planeGeometry args={size} />
    </mesh>
    <mesh position={[0, 0, -z]} rotation={[0, Math.PI, 0]} material={second}>
      <planeGeometry args={size} />
    </mesh>
  </>
);

export function ReactAtom() {
  const rings = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (rings.current) rings.current.rotation.z += dt * 0.12;
  });
  return (
    <group>
      <group ref={rings}>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle) => (
          <group key={angle} rotation={[0, 0, angle]}>
            <Solid scale={[1, 0.38, 1]} material={GOLD} shape={SHAPE.ring()} />
          </group>
        ))}
      </group>
      <Solid material={CREAM} shape={SHAPE.core()} />
    </group>
  );
}

export function FirebaseFlame() {
  const tones = [CREAM, GOLD, OCHRE];
  return (
    <group>
      {SHAPE.flame().map((shape, i) => (
        <Solid key={i} shape={shape} material={tones[i]} position={[0, 0, i * 0.012]} />
      ))}
    </group>
  );
}

export function TypeScriptTile() {
  return (
    <group>
      <Solid material={GOLD} shape={SHAPE.tile()} />
      <TwoFaces first={TS_LIGHT()} second={TS_DARK()} size={[0.96, 0.96]} z={0.031} />
    </group>
  );
}

export function NextCoin() {
  return (
    <group>
      <Solid rotation={[Math.PI / 2, 0, 0]} material={GOLD} shape={SHAPE.coin()} />
      <TwoFaces first={NEXT_LIGHT()} second={NEXT_DARK()} size={[0.95, 0.95]} z={0.046} />
    </group>
  );
}

export function AndroidRobot() {
  return (
    <group scale={0.78} position={[0, 0.02, 0]}>
      <group position={[0, 0.2, 0]}>
        <Solid material={WHITE} shape={SHAPE.head()} />
        <mesh rotation={[Math.PI / 2, 0, 0]} material={WHITE}>
          <circleGeometry args={[0.36, 40]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.14, 0.17, 0.31]} material={BROWN}>
              <sphereGeometry args={[0.038, 16, 12]} />
            </mesh>
            <Solid position={[side * 0.19, 0.4, 0]} rotation={[0, 0, -side * 0.5]} material={GOLD} shape={SHAPE.antenna()} />
          </group>
        ))}
      </group>
      <Solid position={[0, -0.14, 0]} material={WHITE} shape={SHAPE.torso()} />
      <Solid position={[-0.48, -0.1, 0]} material={WHITE} shape={SHAPE.arm()} />
      <Solid position={[0.48, -0.1, 0]} material={WHITE} shape={SHAPE.arm()} />
      <Solid position={[-0.17, -0.5, 0]} material={WHITE} shape={SHAPE.leg()} />
      <Solid position={[0.17, -0.5, 0]} material={WHITE} shape={SHAPE.leg()} />
    </group>
  );
}

export function NodeBlock() {
  return (
    <group>
      <Solid material={GOLD} shape={SHAPE.hex()} />
      <TwoFaces first={NODE_LIGHT()} second={NODE_DARK()} size={[0.97, 0.97]} z={0.211} />
    </group>
  );
}

/** Two-sided playing card: navy lattice back, white face. */
export function AppleCard() {
  return (
    <group>
      <Solid material={GOLD} shape={SHAPE.card()} />
      <TwoFaces first={APPLE_DARK()} second={APPLE_LIGHT()} size={CARD_FACE} z={CARD_DEPTH / 2 + 0.001} />
    </group>
  );
}

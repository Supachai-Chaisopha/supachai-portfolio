/**
 * Draws the 3D character with Three.js. The model has a skeleton and ready-made
 * animations; the face is painted from the original picture, so the eyes can
 * look around and blink.
 */

import {
  AnimationMixer,
  type Bone,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  Float32BufferAttribute,
  HemisphereLight,
  LoopRepeat,
  type Mesh,
  Mesh as ThreeMesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SkeletonHelper,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** The animations inside the model file */
export type Clip =
  | "idle"
  | "talk"
  | "wave"
  | "walk"
  | "wai"
  | "present"
  | "think";

/** How the model looks. Everything but "finished" shows how it was made. */
export type Look = "finished" | "plain" | "wireframe" | "skeleton";

/** Where the feet are on screen, and how many pixels one meter is */
export type Placement = { x: number; ground: number; scale: number };

export type Moment = {
  placement: Placement;
  /** Direction of the body: 0 faces the viewer, 1.57 faces right */
  heading: number;
  /** Head and eye direction, from -1 to 1 */
  lookX: number;
  lookY: number;
  blink: number;
  smile: number;
  /** Entrance, from 0 (hidden) to 1 (visible) */
  reveal: number;
  /** Fades the body out above this line on screen, for the hero */
  fadeLine: number | null;
};

export const HEIGHT = 1.8;
const CAMERA_DISTANCE = 7;
const CAMERA_HEIGHT = 1.05;

/* -------------------------------------------------------------------------- */
/* Face: painted from the original 1312 x 1199 picture                        */
/* -------------------------------------------------------------------------- */

const faceFunctions = `
varying vec2 vPicture;
varying float vHeight;
uniform sampler2D uFace;
uniform sampler2D uEyelids;
uniform sampler2D uIris;
uniform vec2 uGaze;
uniform float uBlink;
uniform float uSmile;
uniform float uReveal;
uniform vec2 uFade;
uniform vec4 uPlain;
uniform float uGhost;
const float CENTER = 655.25;

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

vec3 drawEyes(vec3 face, vec2 p) {
  vec2 local = (p - vec2(456.0, 392.0)) / vec2(400.0, 116.0);
  if (local.x < 0.01 || local.x > 0.99 || local.y < 0.02 || local.y > 0.98) return face;
  vec3 skin = texture2D(uEyelids, vec2(local.x, local.y * 0.5)).rgb;
  float opening = texture2D(uEyelids, vec2(local.x, 0.5 + local.y * 0.5)).r;

  // The right eye is a mirror image of the left one
  float middle = p.x < CENTER ? 550.5 : 760.0;
  float mirrored = p.x < CENTER ? p.x : 2.0 * CENTER - p.x;
  float across = abs((mirrored - 539.5) / 54.0);
  float top = 415.0 + 44.0 * pow(across, 2.4);
  float bottom = max(491.0 - 26.0 * pow(across, 3.0), top);

  vec2 center = vec2(middle, 455.0) + uGaze;
  vec4 iris = texture2D(uIris, clamp((p - center) / 80.0 + 0.5, 0.0, 1.0));
  vec3 eye = iris.rgb + face * (1.0 - iris.a);
  eye *= mix(0.7, 1.0, smoothstep(0.0, 15.0, p.y - top));
  float shine = 1.0 - smoothstep(7.2, 8.8, distance(p, center * 0.8 + vec2(middle, 455.0) * 0.2 + vec2(16.5, -17.0)));
  float glint = 1.0 - smoothstep(2.6, 4.2, distance(p, center + vec2(-13.0, 15.0)));
  eye = mix(eye, vec3(1.0), max(shine, glint * 0.45));
  vec3 result = mix(face, eye, opening);

  // Eyelid: skin above the moving edge, with the lashes along it
  float lid = mix(top, bottom + 2.5, uBlink);
  float started = smoothstep(0.0, 0.12, uBlink);
  float covered = max(1.0 - smoothstep(lid - 1.0, lid + 1.0, p.y), smoothstep(0.98, 1.04, across));
  result = mix(result, skin, covered * started);
  float thickness = 4.2 - 1.6 * across;
  float lash = 1.0 - smoothstep(thickness, thickness + 1.4, abs(p.y - lid + 3.0));
  return mix(result, vec3(0.16, 0.1, 0.09), lash * (1.0 - smoothstep(0.96, 1.03, across)) * started);
}

vec4 drawFace(vec2 p) {
  // Only the middle of the face; the edges come from the model
  vec2 around = (p - vec2(CENTER, 535.0)) / vec2(205.0, 212.0);
  float edge = pow(pow(abs(around.x), 3.2) + pow(abs(around.y), 3.2), 1.0 / 3.2);
  float mask = 1.0 - smoothstep(0.84, 1.0, edge);
  if (mask <= 0.0) return vec4(0.0);
  vec2 mouth = p - vec2(657.0, 628.0);
  float near = exp(-pow(mouth.x / 100.0, 2.0) - pow(mouth.y / 48.0, 2.0));
  p.x -= mouth.x * 0.13 * uSmile * near;
  p.y += 9.0 * uSmile * near * smoothstep(20.0, 85.0, abs(mouth.x));
  vec3 face = texture2D(uFace, p / vec2(1312.0, 1199.0)).rgb;
  return vec4(toLinear(drawEyes(face, p)), mask);
}`;

/* -------------------------------------------------------------------------- */
/* Renderer                                                                   */
/* -------------------------------------------------------------------------- */

export async function createCharacter(canvas: HTMLCanvasElement) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }
  renderer.outputColorSpace = SRGBColorSpace;

  const loadTexture = async (name: string) => {
    const texture = await new TextureLoader().loadAsync(`/character/${name}.webp`);
    texture.flipY = false;
    texture.anisotropy = 4;
    texture.premultiplyAlpha = name === "iris";
    return texture;
  };
  const [file, face, eyelids, iris] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/character/character.glb"),
    loadTexture("face"),
    loadTexture("eyelids"),
    loadTexture("iris"),
  ]);

  const scene = new Scene();
  const environment = new PMREMGenerator(renderer);
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  environment.dispose();

  // Soft light from the front, and the page's cyan and blue from behind
  scene.add(new HemisphereLight(0xffffff, 0x8899bb, 0.75));
  const lights: [number, number, [number, number, number]][] = [
    [0xfff4e8, 1.35, [-1.6, 2.6, 4]],
    [0x22d3ee, 5, [-3, 1.8, -2.4]],
    [0x3b82f6, 6, [3, 1.8, -2.4]],
  ];
  for (const [color, strength, position] of lights) {
    const light = new DirectionalLight(color, strength);
    light.position.set(...position);
    scene.add(light);
  }

  const uniforms = {
    uFace: { value: face as Texture },
    uEyelids: { value: eyelids as Texture },
    uIris: { value: iris as Texture },
    uGaze: { value: [0, 0] },
    uBlink: { value: 0 },
    uSmile: { value: 0 },
    uReveal: { value: 1 },
    uFade: { value: [-1000, -999] },
    // One color instead of the picture: red, green, blue, and how much
    uPlain: { value: [0, 0, 0, 0] },
    uGhost: { value: 1 },
  };

  const body = new Group();
  body.add(file.scene);
  scene.add(body);
  const bones: Record<string, Bone> = {};
  const materials: MeshStandardMaterial[] = [];
  const shells: Mesh[] = [];
  const parts: Object3D[] = [];
  file.scene.traverse((part) => parts.push(part));
  parts.forEach((part) => {
    if ((part as Bone).isBone) bones[part.name] = part as Bone;
    if (!(part as Mesh).isMesh) return;
    const mesh = part as Mesh;
    mesh.frustumCulled = false;
    const material = mesh.material as MeshStandardMaterial;
    material.transparent = true;
    materials.push(material);
    // Drawn first and invisible, so a see-through body does not show its inside
    const shell = mesh.clone();
    shell.material = new MeshBasicMaterial({
      colorWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    shell.renderOrder = -0.5;
    shell.visible = false;
    mesh.parent?.add(shell);
    shells.push(shell);
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `attribute vec2 uv1;
varying vec2 vPicture;
varying float vHeight;
varying float vRest;
${shader.vertexShader}`.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vPicture = uv1 * vec2(1312.0, 1199.0);
vRest = position.y;
vHeight = (modelMatrix * vec4(transformed, 1.0)).y;`,
      );
      shader.fragmentShader = `varying float vRest;
${faceFunctions}
${shader.fragmentShader}`
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
vec4 painted = drawFace(vPicture);
diffuseColor.rgb = mix(diffuseColor.rgb, painted.rgb, painted.a);
diffuseColor.rgb = mix(diffuseColor.rgb, uPlain.rgb, uPlain.a);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
float isDark = 1.0 - smoothstep(0.04, 0.1, dot(diffuseColor.rgb, vec3(0.33)));
// Hair and shoes shine more than cloth and skin
float shiny = isDark * (smoothstep(1.4, 1.46, vRest) + 1.0 - smoothstep(0.09, 0.11, vRest));
roughnessFactor = mix(mix(0.62, 0.82, isDark), 0.36, shiny * (1.0 - painted.a));`,
        )
        .replace(
          "#include <dithering_fragment>",
          `#include <dithering_fragment>
// Entrance: a line of light builds the character, head first
float line = mix(1.95, -0.05, uReveal);
float shown = smoothstep(line, line + 0.01, vHeight);
if (uReveal < 1.0) gl_FragColor.rgb += vec3(0.13, 0.83, 0.93) * exp(-abs(vHeight - line) / 0.035);
shown *= smoothstep(uFade.x, uFade.y, gl_FragCoord.y);
if (shown < 0.004) discard;
gl_FragColor.a *= shown * uGhost;`,
        );
    };
  });

  // Light on the ground below the feet
  const ground = new ThreeMesh(
    new PlaneGeometry(1.5, 1.5),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uAlpha: { value: 0 } },
      vertexShader:
        "varying vec2 vPoint; void main() { vPoint = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vPoint;
uniform float uAlpha;
void main() {
  float far = length(vPoint);
  float shadow = 0.55 * exp(-pow(far / 0.36, 2.0));
  float glow = 0.32 * pow(max(1.0 - far, 0.0), 1.5) + 0.5 * exp(-pow((far - 0.72) / 0.025, 2.0));
  gl_FragColor = vec4(vec3(0.13, 0.83, 0.93) * glow, glow * 0.7 + shadow) * uAlpha;
}`,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.renderOrder = -1;
  scene.add(ground);

  // Lines and joints of the skeleton, only visible in the skeleton look
  const skeleton = new SkeletonHelper(file.scene);
  const joints = new Points(
    new BufferGeometry(),
    new PointsMaterial({ color: 0xffffff, size: 5, sizeAttenuation: false, depthTest: false, transparent: true }),
  );
  const jointList = Object.values(bones);
  const jointPlaces = new Float32BufferAttribute(jointList.length * 3, 3);
  joints.geometry.setAttribute("position", jointPlaces);
  joints.frustumCulled = false;
  skeleton.setColors(new Color(0x22d3ee), new Color(0x3b82f6));
  skeleton.visible = joints.visible = false;
  scene.add(skeleton, joints);
  const jointPlace = new Vector3();

  const mixer = new AnimationMixer(file.scene);
  const actions = Object.fromEntries(
    file.animations.map((clip) => [clip.name, mixer.clipAction(clip).setLoop(LoopRepeat, Infinity)]),
  );
  // A brisk walk: 0.8 meters per second
  actions.walk.timeScale = 1.3;
  let current: Clip | null = null;

  const camera = new PerspectiveCamera(20, 1, 0.1, 30);
  camera.position.set(0, CAMERA_HEIGHT, CAMERA_DISTANCE);

  // Prepares the graphics card, so the first frame does not stutter
  await renderer.compileAsync(scene, camera);

  const parentTurn = new Quaternion();
  const change = new Quaternion();
  const UP = new Vector3(0, 1, 0);
  const ACROSS = new Vector3(1, 0, 0);

  /** Turns a bone around a direction in the scene, on top of its animation. */
  function turnBone(bone: Bone, direction: Vector3, angle: number) {
    bone.parent?.getWorldQuaternion(parentTurn);
    change.setFromAxisAngle(direction, angle);
    bone.quaternion.premultiply(parentTurn).premultiply(change).premultiply(parentTurn.invert());
    bone.updateWorldMatrix(false, true);
  }

  return {
    /** Length of an animation in seconds */
    lengthOf: (clip: Clip) => actions[clip].getClip().duration,

    /** Starts an animation and blends out the one before it. */
    play(clip: Clip, blend = 0.45) {
      if (clip === current) return;
      const next = actions[clip].reset().play();
      if (current) actions[current].crossFadeTo(next, blend, false);
      current = clip;
    },

    /** Holds one moment of an animation, used when motion is off. */
    freeze(clip: Clip, seconds: number) {
      mixer.stopAllAction();
      actions[clip].reset().play().time = seconds;
      current = clip;
    },

    setLook(look: Look) {
      uniforms.uPlain.value =
        look === "finished"
          ? [0, 0, 0, 0]
          : look === "wireframe"
            ? [0.1, 0.65, 0.8, 1]
            : [0.4, 0.44, 0.52, 1];
      uniforms.uGhost.value = look === "skeleton" ? 0.3 : 1;
      for (const material of materials) material.wireframe = look === "wireframe";
      const hasSkeleton = look === "skeleton";
      skeleton.visible = joints.visible = hasSkeleton;
      for (const shell of shells) shell.visible = hasSkeleton;
    },

    resize(width: number, height: number, pixelRatio: number) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    },

    draw(elapsed: number, view: { width: number; height: number }, moment: Moment) {
      const { placement, fadeLine, lookX, lookY } = moment;
      mixer.update(elapsed);
      body.rotation.y = moment.heading;
      body.updateMatrixWorld(true);
      // Added on top of the animation, and taken away after drawing
      const turned = [bones.spine_03, bones.neck_01, bones.head];
      const before = turned.map((bone) => bone.quaternion.clone());
      turnBone(bones.spine_03, UP, lookX * 0.08);
      turnBone(bones.neck_01, UP, lookX * 0.16);
      turnBone(bones.head, UP, lookX * 0.3);
      turnBone(bones.head, ACROSS, lookY * 0.2);

      if (joints.visible) {
        jointList.forEach((bone, index) => {
          bone.getWorldPosition(jointPlace);
          jointPlaces.setXYZ(index, jointPlace.x, jointPlace.y, jointPlace.z);
        });
        jointPlaces.needsUpdate = true;
      }

      uniforms.uGaze.value = [lookX * 11, lookY * 6];
      uniforms.uBlink.value = moment.blink;
      uniforms.uSmile.value = moment.smile;
      uniforms.uReveal.value = moment.reveal;
      const ratio = renderer.getPixelRatio();
      const line = fadeLine === null ? -2000 : (view.height - fadeLine) * ratio;
      uniforms.uFade.value = [line, line + 110 * ratio];
      ground.material.uniforms.uAlpha.value = fadeLine === null ? moment.reveal : 0;

      // The camera stays still; its picture is shifted to the place on screen
      const visible = view.height / placement.scale;
      camera.fov = (Math.atan(visible / 2 / CAMERA_DISTANCE) * 360) / Math.PI;
      camera.aspect = view.width / view.height;
      const middle = placement.ground - CAMERA_HEIGHT * placement.scale;
      camera.setViewOffset(
        view.width,
        view.height,
        view.width / 2 - placement.x,
        view.height / 2 - middle,
        view.width,
        view.height,
      );
      renderer.render(scene, camera);
      turned.forEach((bone, index) => bone.quaternion.copy(before[index]));
    },
  };
}

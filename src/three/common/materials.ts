import { MeshBasicMaterial, ShaderMaterial } from "three";
import { resources } from "../../utils/resources";
import shadowVertexShader from "../shaders/shadow-catcher/vertex.glsl";
import shadowFragmentShader from "../shaders/shadow-catcher/fragment.glsl";

import type { Material } from "three";

let roomMaterial: Material | null = null;
let chairMaterial: Material | null = null;
let contactMaterial: Material | null = null;
let shadowMaterial: ShaderMaterial | null = null;

export const getRoomMaterial = (): Material => {
  if (roomMaterial) return roomMaterial;
  const texture = resources.items["room-texture"];
  texture.flipY = false;

  roomMaterial = new MeshBasicMaterial({ map: texture });

  return roomMaterial;
};

export const getChairMaterial = (): Material => {
  if (chairMaterial) return chairMaterial;
  const texture = resources.items["room-texture"];
  texture.flipY = false;

  const mat = new MeshBasicMaterial({ map: texture });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #include <map_fragment>
      float chairLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
      float chairMask = smoothstep(0.015, 0.085, chairLum);
      vec3 blueTone = vec3(0.022, 0.13, 0.66) * (0.28 + chairLum * 1.55);
      diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.85, 0.9, 1.0), blueTone, chairMask);
      `,
    );
  };
  mat.customProgramCacheKey = () => "chair-blue-v1";
  chairMaterial = mat;

  return chairMaterial;
};

export const getContactMaterial = (): Material => {
  if (contactMaterial) return contactMaterial;
  const texture = resources.items["contact-texture"];
  texture.flipY = false;

  contactMaterial = new MeshBasicMaterial({ map: texture });

  return contactMaterial;
};

export const getShadowMaterial = (): ShaderMaterial => {
  if (shadowMaterial) return shadowMaterial;

  shadowMaterial = new ShaderMaterial({
    vertexShader: shadowVertexShader,
    fragmentShader: shadowFragmentShader,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTexture: { value: null },
      uColorBackground: { value: null },
      uColorShadow: { value: null },
    },
  });

  return shadowMaterial;
};

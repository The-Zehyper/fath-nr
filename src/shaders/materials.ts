// Custom GLSL: subtle depth movement for the owner's transparent portrait.
export const portraitVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 displaced = position;
    float waveA = sin((position.x * 2.1) + uTime * 0.65);
    float waveB = cos((position.y * 2.7) - uTime * 0.42);
    float breathing = waveA * waveB * 0.025;
    float pointerDepth = (uMouse.x * position.x + uMouse.y * position.y) * 0.018;
    displaced.z += breathing + pointerDepth;
    vDepth = displaced.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

export const portraitFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec4 portrait = texture2D(uMap, vUv);
    float rim = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.76, vUv.x);
    float softLight = 0.985 + 0.025 * sin(uTime * 0.7 + vUv.y * 4.0) + vDepth * 0.12;
    vec3 blueLift = vec3(0.04, 0.12, 0.25) * (1.0 - rim) * 0.04;
    float fade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    gl_FragColor = vec4(portrait.rgb * softLight + blueLift, portrait.a * fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Procedural liquid-glass blob, displaced per vertex and shaded with a blue/forest Fresnel.
export const blobVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec3 p = position;
    float n1 = sin(p.x * 3.3 + uTime * 0.55) * cos(p.y * 2.7 - uTime * 0.4);
    float n2 = sin(p.z * 4.1 - uTime * 0.32) * 0.055;
    p += normal * (n1 * 0.075 + n2);
    vPosition = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const blobFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDirection), 0.0), 2.0);
    float pulse = 0.5 + 0.5 * sin(uTime * 0.42 + vPosition.y * 2.0);
    vec3 deep = vec3(0.039, 0.145, 0.251);  // #0A2540
    vec3 electric = vec3(0.118, 0.435, 1.0); // #1E6FFF
    vec3 forest = vec3(0.043, 0.239, 0.180); // #0B3D2E
    vec3 base = mix(deep, forest, smoothstep(-0.9, 0.95, vPosition.y + pulse * 0.22));
    vec3 color = mix(base, electric, fresnel * 0.72 + pulse * 0.08);
    color += vec3(0.08, 0.52, 0.34) * pow(max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.8, 1.0))), 0.0), 5.0) * 0.22;
    gl_FragColor = vec4(color, 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;


// A soft elliptical grounding shadow behind the cut-out portrait.
export const shadowFragmentShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.55, 2.15);
    float d = length(p);
    float alpha = (1.0 - smoothstep(0.12, 0.78, d)) * 0.2;
    gl_FragColor = vec4(vec3(0.039, 0.145, 0.251), alpha);
  }
`;

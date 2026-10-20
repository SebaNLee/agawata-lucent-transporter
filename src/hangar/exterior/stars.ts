import * as THREE from "three";

export const STARS = {
  count: 3000,
  radius: 2600,
  spread: 0.2,
  size: 2.4,
} as const;

let starSprite: THREE.DataTexture | undefined;

function getStarSprite(): THREE.DataTexture {
  if (!starSprite) {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    const half = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x + 0.5 - half) / half;
        const dy = (y + 0.5 - half) / half;
        const d = Math.hypot(dx, dy);

        const alpha = d <= 0.35 ? 1 - (0.45 * d) / 0.35 : 0.55 * (1 - (d - 0.35) / 0.65);
        const index = (y * size + x) * 4;

        data[index] = 255;
        data[index + 1] = 255;
        data[index + 2] = 255;
        data[index + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
      }
    }

    starSprite = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    starSprite.colorSpace = THREE.SRGBColorSpace;
    starSprite.minFilter = THREE.LinearFilter;
    starSprite.magFilter = THREE.LinearFilter;
    starSprite.generateMipmaps = false;
    starSprite.needsUpdate = true;
  }
  return starSprite;
}

export function buildStars(): THREE.Points {
  const random = Math.random;
  const positions = new Float32Array(STARS.count * 3);
  const colors = new Float32Array(STARS.count * 3);

  const color = new THREE.Color();

  for (let i = 0; i < STARS.count; i++) {
    const z = 1 - random() * 2;
    const phi = random() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    const radius = STARS.radius * (1 - STARS.spread * random());

    positions[i * 3] = Math.cos(phi) * ring * radius;
    positions[i * 3 + 1] = z * radius;
    positions[i * 3 + 2] = Math.sin(phi) * ring * radius;

    const brightness = 0.35 + random() * 0.65;
    const cool = random() * 0.2;
    color.setRGB(brightness * (1 - cool), brightness * (1 - cool * 0.5), brightness);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    map: getStarSprite(),
    size: STARS.size,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const stars = new THREE.Points(geometry, material);
  stars.name = "stars";
  return stars;
}

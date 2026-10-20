import * as THREE from "three";

export const STARS = {
  count: 3000,
  radius: 2600,
  spread: 0.2,
  size: 2.4,
} as const;

let starSprite: THREE.CanvasTexture;

function getStarSprite(): THREE.CanvasTexture {
  if (!starSprite) {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      const half = size / 2;
      const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
      gradient.addColorStop(0.35, "rgba(255, 255, 255, 0.55)");
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }

    starSprite = new THREE.CanvasTexture(canvas);
    starSprite.colorSpace = THREE.SRGBColorSpace;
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

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  if (className !== undefined && className !== "") {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }

  return node;
}

const FRAME_CORNERS = ["tl", "tr", "bl", "br"] as const;

export function addFrameCorners(element: HTMLElement): void {
  if (element.querySelector(":scope > .ui-corners") !== null) {
    return;
  }

  const corners = el("span", "ui-corners");
  corners.setAttribute("aria-hidden", "true");

  for (const corner of FRAME_CORNERS) {
    corners.append(el("i", `ui-corner ui-corner--${corner}`));
  }

  element.prepend(corners);
}

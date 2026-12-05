import type { CameraModeId } from "../scene/cameras/types.js";
import { UI_FAMILIES, type FamilyId, type FamilyMeta, type ParamValue, type VariantMeta } from "../ships/catalog.js";
import { createButton, createSelect, type ButtonControl, type Control } from "./controls.js";
import { addFrameCorners, el } from "./dom.js";
import { createParamForm, type ParamForm } from "./paramForm.js";

export interface CameraOption {
  readonly id: CameraModeId;
  readonly label: string;
  readonly shortcut: string;
  readonly enabled: boolean;
}

export interface ShipPanelState {
  readonly status: "running" | "paused" | "complete";
  readonly camera: CameraModeId;
  readonly cameras: ReadonlyArray<CameraOption>;
  readonly dirty: boolean;
  readonly interiorLights: boolean;
  readonly config: Readonly<Record<FamilyId, string>>;
  readonly params: Readonly<Record<FamilyId, Readonly<Record<string, ParamValue>>>>;
}

export interface ShipPanelActions {
  onVariantChange(family: FamilyId, variantId: string): void;
  onParamChange(family: FamilyId, key: string, value: ParamValue): void;
  onGenerate(): void;
  onPauseToggle(): void;
  onComplete(): void;
  onLaunch(): void;
  onRestart(): void;
  onCameraChange(id: CameraModeId): void;
  onToggleInteriorLights(): void;
}

export interface ShipPanel {
  update(state: ShipPanelState): void;
  destroy(): void;
}

interface FamilyView {
  readonly meta: FamilyMeta;
  readonly select: Control<string> | null;
  readonly form: ParamForm;
}

function separator(): HTMLElement {
  const rule = el("div", "ui-rule");
  rule.setAttribute("aria-hidden", "true");
  return rule;
}

export function createShipPanel(root: HTMLElement, actions: ShipPanelActions): ShipPanel {
  root.replaceChildren();
  root.classList.add("ui-panel", "ui-frame");
  addFrameCorners(root);

  const body = el("div", "ui-body");
  root.append(body);

  const header = el("div", "ui-header");
  header.append(el("h1", "ui-title", "Agawata's Lucent Transporter"));

  const cameraSection = el("section", "ui-section");
  const cameraGrid = el("div", "ui-cameras");
  cameraSection.append(el("h2", "ui-section__title", "Cameras"), cameraGrid);

  const componentsButton = createButton(
    "Components",
    () => {
      window.location.href = `${import.meta.env.BASE_URL}components.html`;
    },
    {
      variant: "primary",
      wide: true,
    },
  );

  const componentsRow = el("div", "ui-actions");
  componentsRow.append(componentsButton.element);

  const hangarSection = el("section", "ui-section");
  const lightsButton = createButton("Interior lights: On", actions.onToggleInteriorLights, { wide: true });
  hangarSection.append(el("h2", "ui-section__title", "Hangar"), lightsButton.element);

  body.append(header, separator(), cameraSection, separator(), componentsRow, separator(), hangarSection);

  const familyViews: FamilyView[] = [];

  for (const family of UI_FAMILIES) {
    const section = el("section", "ui-section");
    section.append(el("h2", "ui-section__title", family.label));

    let select: Control<string> | null = null;

    if (family.variants.length > 0) {
      const first = family.variants[0];
      const field = el("label", "ui-field");
      field.append(el("span", "ui-field__label", "Variant"));

      select = createSelect(
        family.variants.map((variant) => ({ value: variant.id, label: variant.label })),
        first.id,
        (value) => actions.onVariantChange(family.id, value),
      );
      field.append(select.element);
      section.append(field);
    } else if (family.emptyHint !== undefined) {
      section.append(el("p", "ui-empty", family.emptyHint));
    }

    const form = createParamForm((key, value) => actions.onParamChange(family.id, key, value));
    section.append(form.element);
    familyViews.push({ meta: family, select, form });

    body.append(separator(), section);
  }

  const assemblySection = el("section", "ui-section");
  const actionRow = el("div", "ui-actions");
  const generateButton = createButton("Generate", actions.onGenerate, {
    variant: "primary",
    wide: true,
  });
  const launchButton = createButton("Launch", actions.onLaunch, {
    variant: "primary",
    wide: true,
  });
  const pauseButton = createButton("Pause", actions.onPauseToggle);
  const completeButton = createButton("Complete", actions.onComplete);
  const restartButton = createButton("Restart", actions.onRestart, {
    wide: true,
  });
  const dirtyLine = el("p", "ui-dirty", "Pending config · Generate to apply");
  dirtyLine.hidden = true;

  actionRow.append(
    generateButton.element,
    launchButton.element,
    pauseButton.element,
    completeButton.element,
    restartButton.element,
  );
  assemblySection.append(el("h2", "ui-section__title", "Assembly"), actionRow, dirtyLine);

  const legendSection = el("section", "ui-section");
  legendSection.append(
    el("p", "ui-legend", "1-6 cameras · C cycle camera"),
    el("p", "ui-legend", "SPACE pause/continue · R restart"),
    el("p", "ui-legend", "Launch enters flight mode"),
    el("p", "ui-legend", "Flight: W/S throttle · A/D roll · mouse steer"),
    el("p", "ui-legend", "T use landing gear"),
    el("p", "ui-legend", "F10 hide interface"),
  );

  body.append(separator(), assemblySection, separator(), legendSection);

  const cameraButtons = new Map<CameraModeId, ButtonControl>();
  let cameraSignature = "";

  const renderCameras = (cameras: ReadonlyArray<CameraOption>): void => {
    const signature = cameras.map((camera) => `${camera.id}:${camera.label}:${camera.enabled ? 1 : 0}`).join("|");

    if (signature === cameraSignature) {
      return;
    }

    cameraSignature = signature;
    cameraGrid.replaceChildren();
    cameraButtons.clear();

    for (const camera of cameras) {
      const button = createButton(`${camera.shortcut} · ${camera.label}`, () => actions.onCameraChange(camera.id));
      button.setDisabled(!camera.enabled);
      cameraGrid.append(button.element);
      cameraButtons.set(camera.id, button);
    }
  };

  const currentVariant = (meta: FamilyMeta, variantId: string): VariantMeta | undefined =>
    meta.variants.find((variant) => variant.id === variantId) ?? meta.variants[0];

  return {
    update(state) {
      const configurable = state.status === "complete";

      generateButton.setDisabled(!configurable);
      launchButton.setDisabled(!configurable);
      pauseButton.setDisabled(state.status === "complete");
      pauseButton.setLabel(state.status === "paused" ? "Continue" : "Pause");
      completeButton.setDisabled(state.status === "complete");
      restartButton.setDisabled(false);
      lightsButton.setLabel(state.interiorLights ? "Interior lights: On" : "Interior lights: Off");
      lightsButton.setActive(state.interiorLights);

      dirtyLine.hidden = !state.dirty;

      renderCameras(state.cameras);
      for (const [id, button] of cameraButtons) {
        button.setActive(id === state.camera);
      }

      for (const view of familyViews) {
        const variantId = state.config[view.meta.id];
        const variant = currentVariant(view.meta, variantId);

        view.select?.setValue(variantId);
        view.select?.setDisabled(!configurable);

        if (variant === undefined) {
          view.form.clear("Sin variantes registradas.");
          continue;
        }

        view.form.render(variant, state.params[view.meta.id] ?? variant.defaults, !configurable);
      }
    },
    destroy() {
      root.replaceChildren();
      root.classList.remove("ui-panel", "ui-frame");
    },
  };
}

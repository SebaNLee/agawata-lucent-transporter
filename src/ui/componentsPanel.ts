import type { VariantMeta, ParamValue } from "../ships/catalog.js";
import { createButton, createSelect, type ButtonControl, type SelectControl } from "./controls.js";
import { addFrameCorners, el } from "./dom.js";
import { createParamForm } from "./paramForm.js";

export type ViewerFamilyId = "wing" | "engine" | "weapon" | "fuselage";

export interface ViewerFamilyOption {
  readonly id: ViewerFamilyId;
  readonly label: string;
}

export interface ViewerVariantOption {
  readonly id: string;
  readonly label: string;
}

export interface ComponentsPanelState {
  readonly family: ViewerFamilyId;
  readonly variant: string;
  readonly families: ReadonlyArray<ViewerFamilyOption>;
  readonly variants: ReadonlyArray<ViewerVariantOption>;
  readonly meta: VariantMeta | undefined;
  readonly params: Readonly<Record<string, ParamValue>>;
  readonly wireframe: boolean;
  readonly technicalView: boolean;
  readonly edges: boolean;
  readonly status: string;
}

export interface ComponentsPanelActions {
  onFamilyChange(family: ViewerFamilyId): void;
  onVariantChange(variant: string): void;
  onParamChange(key: string, value: ParamValue): void;
  onToggleWireframe(): void;
  onToggleTechnicalView(): void;
  onToggleEdges(): void;
  onFrame(): void;
  onBack(): void;
}

export interface ComponentsPanel {
  update(state: ComponentsPanelState): void;
  destroy(): void;
}

function separator(): HTMLElement {
  return el("div", "ui-rule");
}

export function createComponentsPanel(root: HTMLElement, actions: ComponentsPanelActions): ComponentsPanel {
  root.replaceChildren();
  root.classList.add("ui-panel", "ui-frame");
  addFrameCorners(root);

  const body = el("div", "ui-body");
  root.append(body);

  const header = el("div", "ui-header");
  header.append(el("h1", "ui-title", "Components"), el("span", "ui-subtitle", "Procedural parts"));
  body.append(header);

  const viewerSection = el("section", "ui-section");
  const viewerActions = el("div", "ui-actions");
  const frameButton = createButton("Frame view", actions.onFrame);
  const wireframeButton = createButton("Wireframe: Off", actions.onToggleWireframe);
  const technicalButton = createButton("Technical: Off", actions.onToggleTechnicalView);
  const edgesButton = createButton("Edges: Off", actions.onToggleEdges);
  viewerActions.append(frameButton.element, wireframeButton.element, technicalButton.element, edgesButton.element);

  const statusLine = el("p", "ui-status");
  viewerSection.append(
    el("h2", "ui-section__title", "Viewer"),
    viewerActions,
    el("p", "ui-hint", "Drag to orbit · wheel to zoom · F10 hide UI"),
    statusLine,
  );

  const componentSection = el("section", "ui-section");
  const familyField = el("label", "ui-field");
  familyField.append(el("span", "ui-field__label", "Family"));

  let familySelect: SelectControl | null = null;

  const variantField = el("label", "ui-field");
  variantField.append(el("span", "ui-field__label", "Variant"));

  const variantSelect = createSelect([], "", (value) => actions.onVariantChange(value));
  variantField.append(variantSelect.element);

  const form = createParamForm((key, value) => actions.onParamChange(key, value));

  componentSection.append(el("h2", "ui-section__title", "Component"), familyField, variantField, form.element);

  const backButton = createButton("Back to hangar", actions.onBack, {
    variant: "primary",
    wide: true,
  });
  const backRow = el("div", "ui-actions");
  backRow.append(backButton.element);

  body.append(separator(), viewerSection, separator(), componentSection, separator(), backRow);

  const setToggleButton = (button: ButtonControl, label: string, enabled: boolean): void => {
    button.setLabel(`${label}: ${enabled ? "On" : "Off"}`);
    button.setActive(enabled);
  };

  return {
    update(state) {
      if (familySelect === null) {
        const select = createSelect(
          state.families.map((family) => ({ value: family.id, label: family.label })),
          state.family,
          (value) => actions.onFamilyChange(value as ViewerFamilyId),
        );
        familySelect = select;
        familyField.append(select.element);
      } else {
        familySelect.setOptions(state.families.map((family) => ({ value: family.id, label: family.label })));
        familySelect.setValue(state.family);
      }

      variantSelect.setOptions(state.variants.map((variant) => ({ value: variant.id, label: variant.label })));
      variantSelect.setValue(state.variant);

      if (state.meta === undefined) {
        form.clear("Fixed design, no parameters");
      } else {
        form.render({ ...state.meta, id: `${state.family}:${state.meta.id}` }, state.params, false);
      }

      setToggleButton(wireframeButton, "Wireframe", state.wireframe);
      setToggleButton(technicalButton, "Technical", state.technicalView);
      setToggleButton(edgesButton, "Edges", state.edges);

      statusLine.textContent = state.status;
    },
    destroy() {
      root.replaceChildren();
      root.classList.remove("ui-panel", "ui-frame");
    },
  };
}

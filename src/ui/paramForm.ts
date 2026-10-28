import type { ParamValue, VariantMeta } from "../ships/catalog.js";
import { createRange, createSelect } from "./controls.js";
import { el } from "./dom.js";

export interface ParamForm {
  readonly element: HTMLElement;
  render(variant: VariantMeta, values: Readonly<Record<string, ParamValue>>, disabled: boolean): void;
  clear(message?: string): void;
}

interface Entry {
  readonly key: string;
  setValue(value: ParamValue): void;
  setDisabled(disabled: boolean): void;
}

function toNumber(value: ParamValue | undefined, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function createParamForm(onChange: (key: string, value: ParamValue) => void): ParamForm {
  const host = el("div", "ui-params");
  let entries: Entry[] = [];
  let renderedVariant: string | null = null;
  let lastMessage: string | null = null;

  const clear = (message = "Sin parámetros geométricos."): void => {
    if (renderedVariant === null && lastMessage === message) {
      return;
    }

    host.replaceChildren(el("p", "ui-empty", message));
    entries = [];
    renderedVariant = null;
    lastMessage = message;
  };

  const render = (variant: VariantMeta, values: Readonly<Record<string, ParamValue>>, disabled: boolean): void => {
    if (renderedVariant !== variant.id) {
      host.replaceChildren();
      entries = [];
      lastMessage = null;

      if (variant.params.length === 0) {
        host.append(el("p", "ui-empty", "Sin parámetros geométricos."));
      }

      for (const spec of variant.params) {
        const value = values[spec.key] ?? variant.defaults[spec.key];

        if (spec.kind === "range") {
          const control = createRange(spec, toNumber(value, spec.min), (next) => onChange(spec.key, next));
          entries.push({
            key: spec.key,
            setValue: control.setValue,
            setDisabled: control.setDisabled,
          });
          host.append(control.element);
        } else {
          const control = createSelect(spec.options, String(value ?? ""), (next) => onChange(spec.key, next));
          entries.push({
            key: spec.key,
            setValue: control.setValue,
            setDisabled: control.setDisabled,
          });
          host.append(control.element);
        }
      }

      renderedVariant = variant.id;
    }

    for (const entry of entries) {
      const value = values[entry.key] ?? variant.defaults[entry.key];
      if (value !== undefined) {
        entry.setValue(value);
      }
      entry.setDisabled(disabled);
    }
  };

  return { element: host, render, clear };
}

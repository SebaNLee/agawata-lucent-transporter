import type { RangeParamSpec } from "../ships/catalog.js";
import { el } from "./dom.js";

export interface Control<T> {
  readonly element: HTMLElement;
  setValue(value: T): void;
  setDisabled(disabled: boolean): void;
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectControl extends Control<string> {
  setOptions(options: ReadonlyArray<SelectOption>): void;
}

export function createRange(spec: RangeParamSpec, value: number, onChange: (value: number) => void): Control<number> {
  const row = el("label", "ui-range");
  if (spec.pending === true) {
    row.classList.add("is-pending");
  }

  const name = el("span", "ui-range__label", spec.label);
  if (spec.pending === true) {
    name.title = "TODO"; // TODO
  }

  const input = el("input", "ui-range__input");
  input.type = "range";
  input.min = String(spec.min);
  input.max = String(spec.max);
  input.step = String(spec.step);
  input.value = String(value);

  const output = el("output", "ui-range__value");
  const format = (): string => `${input.value}${spec.unit ?? ""}`;
  output.textContent = format();

  input.addEventListener("input", () => {
    output.textContent = format();
    onChange(Number(input.value));
  });

  row.append(name, output, input);

  return {
    element: row,
    setValue(next) {
      const text = String(next);
      if (input.value !== text) {
        input.value = text;
        output.textContent = format();
      }
    },
    setDisabled(disabled) {
      input.disabled = disabled;
      row.classList.toggle("is-disabled", disabled);
    },
  };
}

export function createSelect(
  options: ReadonlyArray<SelectOption>,
  value: string,
  onChange: (value: string) => void,
): SelectControl {
  const select = el("select", "ui-select");

  const renderOptions = (next: ReadonlyArray<SelectOption>): void => {
    const previous = select.value;
    select.replaceChildren(
      ...next.map((option) => {
        const node = el("option", undefined, option.label);
        node.value = option.value;
        return node;
      }),
    );

    if (next.some((option) => option.value === previous)) {
      select.value = previous;
    } else if (next.length > 0) {
      select.value = next[0].value;
    }
  };

  renderOptions(options);
  select.value = value;
  select.addEventListener("change", () => onChange(select.value));

  return {
    element: select,
    setValue(next) {
      if (select.value !== next) {
        select.value = next;
      }
    },
    setDisabled(disabled) {
      select.disabled = disabled;
      select.classList.toggle("is-disabled", disabled);
    },
    setOptions: renderOptions,
  };
}

export interface ButtonOptions {
  readonly variant?: "primary" | "ghost";
  readonly wide?: boolean;
}

export interface ButtonControl {
  readonly element: HTMLButtonElement;
  setLabel(label: string): void;
  setDisabled(disabled: boolean): void;
  setActive(active: boolean): void;
}

export function createButton(label: string, onClick: () => void, options: ButtonOptions = {}): ButtonControl {
  const button = el("button", "ui-button");
  button.type = "button";
  button.textContent = label;

  if (options.variant === "primary") {
    button.classList.add("ui-button--primary");
  } else if (options.variant === "ghost") {
    button.classList.add("ui-button--ghost");
  }
  if (options.wide === true) {
    button.classList.add("ui-button--wide");
  }

  button.addEventListener("click", onClick);

  return {
    element: button,
    setLabel(next) {
      if (button.textContent !== next) {
        button.textContent = next;
      }
    },
    setDisabled(disabled) {
      button.disabled = disabled;
      button.classList.toggle("is-disabled", disabled);
    },
    setActive(active) {
      button.classList.toggle("is-active", active);
    },
  };
}

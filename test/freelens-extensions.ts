// Minimal stub of `@freelensapp/extensions` for unit tests.
//
// The published package is a shim that reads `Common`, `Main` and `Renderer`
// off `globalThis.FreelensExtensionApi`, which the Freelens host sets before it
// loads an extension. A Vitest process has no host, so importing the real
// package throws. `vitest.config.ts` aliases the import to this file instead.
// The package ships no mocks of its own to use in its place.
//
// Only the surface the tests exercise is stubbed here, and only at runtime: the
// tests are type-checked against the real declaration of the package. Extend it
// as your tests need more of the host API.
import { createElement } from "react";
import { vi } from "vitest";

import type { ChangeEvent } from "react";

interface CheckboxProps {
  label: string;
  value: boolean;
  onChange(value: boolean): void;
}

// The host's `KubeObject`, as far as the maps build one: the node of a Helm
// release stands on an object made with it.
class KubeObject {
  declare kind: string;
  declare metadata: { name: string; namespace?: string };

  constructor(data: object) {
    Object.assign(this, data);
  }

  getName() {
    return this.metadata.name;
  }

  getNs() {
    return this.metadata.namespace;
  }
}

// The models that the tooltip of a node tells apart with `instanceof`.
class Pod extends KubeObject {}

class Service extends KubeObject {}

class Deployment extends KubeObject {}

class StatefulSet extends KubeObject {}

class Ingress extends KubeObject {}

class DaemonSet extends KubeObject {}

// The host's checkbox, as far as the preferences use it.
const Checkbox = ({ label, value, onChange }: CheckboxProps) =>
  createElement(
    "label",
    null,
    createElement("input", {
      type: "checkbox",
      checked: value,
      onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked),
    }),
    label,
  );

// The host's store loads the saved model with `fromStore()` and saves it
// whenever `toJSON()` changes, through a `reaction`. The stub keeps nothing; a
// test that needs that behaviour sets up the reaction itself.
class ExtensionStore<M extends object> {
  private static readonly instances = new WeakMap<object, object>();

  static getInstanceOrCreate() {
    const instance = ExtensionStore.instances.get(this) ?? new this({ configName: "", defaults: {} });
    ExtensionStore.instances.set(this, instance);
    return instance;
  }

  constructor(_params: { configName: string; defaults: M }) {}

  loadExtension() {}
}

export const Renderer = {
  LensExtension: class LensExtension {},
  K8sApi: {
    KubeObject,
    Pod,
    Service,
    Deployment,
    StatefulSet,
    Ingress,
    DaemonSet,
    // The host takes the kind and the versions from the class and keeps the
    // rest of the registration.
    detailsFor: (kubeClass: { name: string }, { Details, ...registration }: { Details: unknown }) => ({
      kind: kubeClass.name,
      ...registration,
      components: { Details },
    }),
  },
  // The spinner that a map shows until its stores have loaded, and the title
  // of the map of a details panel.
  Component: {
    Checkbox,
    Spinner: () => null,
    DrawerTitle: ({ children }: { children?: unknown }) => children ?? null,
  },
  // Where a click on a node goes.
  Navigation: { navigate: vi.fn(), showDetails: vi.fn() },
};

export const Common = {
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
  Store: {
    ExtensionStore,
  },
};

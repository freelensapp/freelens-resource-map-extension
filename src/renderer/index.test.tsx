// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { reaction, runInAction } from "mobx";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResourceMapPreferencesStore } from "../common/store";
import KubeResourceMapRenderer from "./index";

import type { Renderer } from "@freelensapp/extensions";

// jsdom has no canvas, and no map renders here: the tests are about the registrations.
vi.mock("react-force-graph-2d", () => ({ default: () => null }));

const preferences = ResourceMapPreferencesStore.getInstanceOrCreate<ResourceMapPreferencesStore>();
const extension: Renderer.LensExtension = new KubeResourceMapRenderer({} as never);

// The host shows a registration while its `visible` is true, and follows it in a computed of its own.
const overviewVisible = () => extension.kubeWorkloadsOverviewItems.map(({ visible }) => visible?.get());
const detailsVisible = () => extension.kubeObjectDetailItems.map(({ visible }) => visible?.get());

const renderPreferences = () =>
  render(
    extension.appPreferences.map(({ title, components: { Input, Hint } }) => (
      <section key={title}>
        <Input />
        <Hint />
      </section>
    )),
  );

afterEach(() => {
  cleanup();
  runInAction(() => {
    preferences.fromStore({ showInWorkloadsOverview: true, showInDetails: true });
  });
});

describe("KubeResourceMapRenderer", () => {
  it("shows the Workloads Overview panel and the six details maps by default", () => {
    expect(overviewVisible()).toEqual([true]);
    expect(detailsVisible()).toEqual(Array(6).fill(true));
  });

  it("hides only the Workloads Overview panel with its checkbox, and shows it again", () => {
    const seen: unknown[] = [];
    const dispose = reaction(overviewVisible, ([visible]) => seen.push(visible));

    try {
      renderPreferences();
      const checkbox = screen.getByLabelText<HTMLInputElement>("Show the Resources panel on the Workloads Overview");

      fireEvent.click(checkbox);
      expect(checkbox.checked).toBe(false);
      expect(detailsVisible()).toEqual(Array(6).fill(true));

      fireEvent.click(checkbox);
      expect(checkbox.checked).toBe(true);
    } finally {
      dispose();
    }

    expect(seen).toEqual([false, true]);
  });

  it("hides only the details maps with their checkbox", () => {
    renderPreferences();
    fireEvent.click(screen.getByLabelText("Show the Resources map in the details of an object"));

    expect(detailsVisible()).toEqual(Array(6).fill(false));
    expect(overviewVisible()).toEqual([true]);
  });
});

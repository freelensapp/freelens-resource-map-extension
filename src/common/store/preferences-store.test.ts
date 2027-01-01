import { reaction, runInAction } from "mobx";
import { describe, expect, it } from "vitest";
import { ResourceMapPreferencesStore } from "./preferences-store";

import type { ResourceMapPreferencesModel } from "./preferences-store";

describe("ResourceMapPreferencesStore", () => {
  it("starts with both maps shown", () => {
    expect(new ResourceMapPreferencesStore().toJSON()).toEqual({ showInWorkloadsOverview: true, showInDetails: true });
  });

  it("changes toJSON() when a preference changes, as the host's reaction needs to save it", () => {
    const store = new ResourceMapPreferencesStore();
    const saved: ResourceMapPreferencesModel[] = [];
    const dispose = reaction(
      () => store.toJSON(),
      (model) => saved.push(model),
    );

    try {
      runInAction(() => {
        store.showInWorkloadsOverview = false;
      });
      runInAction(() => {
        store.fromStore({ showInWorkloadsOverview: true, showInDetails: false });
      });
    } finally {
      dispose();
    }

    expect(saved).toEqual([
      { showInWorkloadsOverview: false, showInDetails: true },
      { showInWorkloadsOverview: true, showInDetails: false },
    ]);
  });
});

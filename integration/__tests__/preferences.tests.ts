/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

// The preferences of the extension, changed in the root frame while a view of
// the kind cluster is open in the cluster frame: the "Resources" panel of
// Workloads > Overview and the map in the details of an object go and come
// back, each with its own checkbox. The session leaves both checked.

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  appReady,
  connectApp,
  connectKindCluster,
  detailsPreference,
  installExtension,
  mapOf,
  openDetails,
  openWorkloadsOverview,
  setPreference,
  settledNodes,
  workloadsOverviewPreference,
} from "./extension-helpers";

import type { Frame } from "playwright";

import type { AppSession } from "./extension-helpers";

const viewTimeout = { timeout: 60 * 1000 };

describe.skipIf(!(await appReady({ cluster: true })))("preferences tests", () => {
  let session: AppSession;
  let frame: Frame;

  beforeAll(async () => {
    session = await connectApp();
    await installExtension(session);
    await setPreference(session, workloadsOverviewPreference, true);
    await setPreference(session, detailsPreference, true);
    frame = await connectKindCluster(session);
  }, 300 * 1000);

  afterAll(async () => {
    if (session) {
      await setPreference(session, workloadsOverviewPreference, true);
      await setPreference(session, detailsPreference, true);
    }

    expect((await session?.close()) ?? []).toEqual([]);
  }, 120 * 1000);

  it("hides the panel of the Workloads Overview, and shows it again", async () => {
    await openWorkloadsOverview(frame);
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(1);

    await setPreference(session, workloadsOverviewPreference, false);
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(0);
    expect(await frame.getByTestId("page-for-workloads-overview").count()).toBe(1);

    await setPreference(session, workloadsOverviewPreference, true);
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(1);
  });

  it("hides the map in the details of an object, and shows it again", async () => {
    await frame.evaluate(() => globalThis.FreelensExtensionApi.Renderer?.Navigation.navigate("/overview"));
    const drawer = await openDetails(frame, "/apis/apps/v1/namespaces/shop/deployments/web");
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(1);

    await setPreference(session, detailsPreference, false);
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(0);
    expect(await drawer.count()).toBe(1);

    await setPreference(session, detailsPreference, true);
    await expect.poll(() => mapOf(frame).count(), viewTimeout).toBe(1);
    // The next session may disconnect the cluster, which fails the requests of a map that still loads.
    await settledNodes(frame);
  });

  it("logs no error", () => {
    expect(session.errors()).toEqual([]);
  });
});

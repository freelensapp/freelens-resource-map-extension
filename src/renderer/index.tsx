import { Renderer } from "@freelensapp/extensions";
import { computed } from "mobx";
import { ResourceMapPreferencesStore } from "../common/store";
import { KubeResourcePage } from "./components";
import { withDetailsErrorBoundary, withPageErrorBoundary } from "./components/error-boundary";
import { KubeControllerChart } from "./components/KubeControllerChart";
import { KubeIngressChart } from "./components/KubeIngressChart";
import { KubePodChart } from "./components/KubePodChart";
import { KubeServiceChart } from "./components/KubeServiceChart";
import { WorkloadsOverviewItem } from "./components/workloads-overview-item";
import { ResourceMapPreferencesHint, ResourceMapPreferencesInput } from "./preferences/resource-map-preferences";

const preferences = ResourceMapPreferencesStore.getInstanceOrCreate<ResourceMapPreferencesStore>();

export default class KubeResourceMapRenderer extends Renderer.LensExtension {
  async onActivate() {
    preferences.loadExtension(this);
  }

  appPreferences = [
    {
      title: "Resource Map",
      components: {
        Input: () => <ResourceMapPreferencesInput />,
        Hint: () => <ResourceMapPreferencesHint />,
      },
    },
  ];

  kubeObjectDetailItems: Renderer.LensExtension["kubeObjectDetailItems"] = [
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.Deployment, {
      priority: 10,
      Details: (props) => <KubeControllerChart {...props} />,
    }),
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.DaemonSet, {
      priority: 10,
      Details: (props) => <KubeControllerChart {...props} />,
    }),
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.StatefulSet, {
      priority: 10,
      Details: (props) => <KubeControllerChart {...props} />,
    }),
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.Pod, {
      priority: 10,
      Details: (props) => <KubePodChart {...props} />,
    }),
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.Service, {
      priority: 10,
      Details: (props) => <KubeServiceChart {...props} />,
    }),
    Renderer.K8sApi.detailsFor(Renderer.K8sApi.Ingress, {
      apiVersions: ["networking.k8s.io/v1", "extensions/v1beta1"],
      priority: 10,
      Details: (props) => <KubeIngressChart {...props} />,
    }),
  ].map((registration) => ({
    ...withDetailsErrorBoundary(this, registration),
    visible: computed(() => preferences.showInDetails),
  }));

  clusterPages: Renderer.LensExtension["clusterPages"] = [
    {
      id: "resource-map",
      components: {
        Page: () => <KubeResourcePage />,
      },
    },
  ].map((registration) => withPageErrorBoundary(this, registration));

  clusterPageMenus = [
    {
      id: "resource-map",
      target: { pageId: "resource-map" },
      title: "Resource Map",
      components: {
        Icon: (props: Renderer.Component.IconProps) => <Renderer.Component.Icon material="bubble_chart" {...props} />,
      },
    },
  ];

  kubeWorkloadsOverviewItems: Renderer.LensExtension["kubeWorkloadsOverviewItems"] = [
    {
      priority: 25,
      visible: computed(() => preferences.showInWorkloadsOverview),
      components: {
        Details: () => <WorkloadsOverviewItem extension={this} />,
      },
    },
  ];
}

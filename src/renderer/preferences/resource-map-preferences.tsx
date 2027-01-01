import { Renderer } from "@freelensapp/extensions";
import { observer } from "mobx-react";
import { ResourceMapPreferencesStore } from "../../common/store";

const {
  Component: { Checkbox },
} = Renderer;

const preferences = ResourceMapPreferencesStore.getInstanceOrCreate<ResourceMapPreferencesStore>();

export const ResourceMapPreferencesInput = observer(() => (
  <>
    <Checkbox
      label="Show the Resources panel on the Workloads Overview"
      value={preferences.showInWorkloadsOverview}
      onChange={(value) => {
        preferences.showInWorkloadsOverview = value;
      }}
    />
    <Checkbox
      label="Show the Resources map in the details of an object"
      value={preferences.showInDetails}
      onChange={(value) => {
        preferences.showInDetails = value;
      }}
    />
  </>
));

export const ResourceMapPreferencesHint = () => <span>The Resource Map page of the cluster is always available.</span>;

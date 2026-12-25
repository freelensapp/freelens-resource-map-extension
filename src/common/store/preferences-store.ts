import { Common } from "@freelensapp/extensions";
import { observable } from "mobx";

export interface ResourceMapPreferencesModel {
  showInWorkloadsOverview: boolean;
  showInDetails: boolean;
}

export class ResourceMapPreferencesStore extends Common.Store.ExtensionStore<ResourceMapPreferencesModel> {
  @observable accessor showInWorkloadsOverview = true;
  @observable accessor showInDetails = true;

  constructor() {
    super({
      configName: "resource-map-preferences-store",
      defaults: {
        showInWorkloadsOverview: true,
        showInDetails: true,
      },
    });
  }

  fromStore({ showInWorkloadsOverview, showInDetails }: ResourceMapPreferencesModel): void {
    this.showInWorkloadsOverview = showInWorkloadsOverview;
    this.showInDetails = showInDetails;
  }

  toJSON(): ResourceMapPreferencesModel {
    return {
      showInWorkloadsOverview: this.showInWorkloadsOverview,
      showInDetails: this.showInDetails,
    };
  }
}

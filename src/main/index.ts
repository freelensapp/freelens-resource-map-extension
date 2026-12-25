import { Main } from "@freelensapp/extensions";
import { ResourceMapPreferencesStore } from "../common/store";

export default class KubeResourceMapMainExtension extends Main.LensExtension {
  async onActivate() {
    await ResourceMapPreferencesStore.getInstanceOrCreate().loadExtension(this);
  }
}

import { ModuleMenu } from "../../modules/config/domains/entities/menu.entity";
import { AIMeta } from "../../modules/ai/module.meta";
import { ConfigMeta } from "../../modules/config/module.meta";
import { CoreMeta } from "../../modules/core/module.meta";
import { LabMonitorMeta } from "../../modules/labmonitor/module.meta";


export const moduleMenus: ModuleMenu[] = [
    CoreMeta.menu(),
    LabMonitorMeta.menu(),
    ConfigMeta.menu(),
    AIMeta.menu(),
]

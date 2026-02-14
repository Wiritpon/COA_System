import { ModuleMenu } from "../../modules/config/domains/entities/menu.entity";
import { RegisteredModules } from "../../modules/registry";


export const moduleMenus: ModuleMenu[] = RegisteredModules.map(m => m.menu());

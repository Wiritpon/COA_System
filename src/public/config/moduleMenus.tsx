import { ModuleMenu } from "../../modules/config/domains/entities/menu.entity";
import ChatMenu from "../pages/backoffice/chat/menu";
import LabMonitorMenu from "../pages/backoffice/labmonitor/menu";
import MyWorkspaceMenu from "../pages/backoffice/myworkspace/menu";
import SystemMenu from "../pages/backoffice/system/menu";


export const moduleMenus: ModuleMenu[] = [
    MyWorkspaceMenu(),
    LabMonitorMenu(),
    SystemMenu(),
    ChatMenu(),
]

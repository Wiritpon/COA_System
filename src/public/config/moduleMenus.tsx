import { FiActivity, FiBarChart2, FiFileText, FiHome, FiLayers, FiLayout, FiLock, FiSettings, FiUsers } from "react-icons/fi";
import SystemMenu from "../pages/backoffice/system/menu";
import LabMonitorMenu from "../pages/backoffice/labmonitor/menu";
import MyWorkspaceMenu from "../pages/backoffice/myworkspace/menu";
import ConfigMenu from "../pages/backoffice/config/menu";
import ChatMenu from "../pages/backoffice/chat/menu";

import { ModuleMenu } from "../common/menu";

export const moduleMenus: ModuleMenu[] = [
    MyWorkspaceMenu(),
    LabMonitorMenu(),
    SystemMenu(),
    ChatMenu(),
]

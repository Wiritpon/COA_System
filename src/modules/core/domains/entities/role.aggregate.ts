import { PermissionEntity } from "./permission.entity";
import { RoleEntity } from "./role.entity";

export type RoleWithPermissionsEntity = RoleEntity & {
    permissions: PermissionEntity[];
}

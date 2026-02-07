import { ResetPasswordUsecase } from "../usecases/users/resetPassword";
import 'dotenv/config';
import * as p from '@clack/prompts';
import { UserSqliteRepository } from "../../persistents/sqlite/repositories/user.sqlite.repository";
import sqliteClient from "../../../../common/persistents/sqliteClient";
import { SyncPermissions } from "../usecases/permissions/syncPermissions";
import { PermissionSqliteRepository } from "../../persistents/sqlite/repositories/permission.sqlite.repository";
import fs from 'fs';
import path from 'path';
export async function main() {

    const DB = process.env.DB
    const DB_FILE_NAME = process.env.DB_FILE_NAME

    if (!DB) {
        console.log("DB is not defined")
        process.exit(1)
    }

    if (DB == 'sqlite') {
        if (!DB_FILE_NAME) {
            console.log("DB_FILE_NAME is not defined")
            process.exit(1)
        }

        console.log("Welcome to sync permissions cli")
        console.log("DB", DB)
        console.log("DB_FILE_NAME", DB_FILE_NAME)

        const modulesDir = path.join(__dirname, '..', '..', '..');
        const allPermissions: string[] = [];
        const modules = fs.readdirSync(modulesDir);

        for (const moduleName of modules) {
            const permissionsDir = path.join(modulesDir, moduleName, 'domains', 'permissions');
            console.log(`Checking ${permissionsDir}`);
            if (fs.existsSync(permissionsDir) && fs.statSync(permissionsDir).isDirectory()) {
                const files = fs.readdirSync(permissionsDir).filter(f => f.endsWith('.ts'));
                console.log(`Found files: ${files.join(', ')}`);
                for (const file of files) {
                    const filePath = path.join(permissionsDir, file);
                    console.log(`Loading ${filePath}`);
                    const perms = require(filePath).default;
                    if (Array.isArray(perms)) {
                        console.log(`Added ${perms.length} permissions`);
                        allPermissions.push(...perms);
                    } else {
                        console.log(`No default export array found in ${file}`);
                    }
                }
            }
        }

        console.log(`Found ${allPermissions.length} permissions across modules`)

        const syncPermissionsUsecase = SyncPermissions({
            permissionRepository: new PermissionSqliteRepository(sqliteClient)
        })

        const result = await syncPermissionsUsecase({
            permissions: allPermissions
        })

        if (result) {
            console.log("Permissions synced successfully")
        } else {
            console.log("Permissions sync failed")
        }

    }

}

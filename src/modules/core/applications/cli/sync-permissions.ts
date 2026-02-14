/*
This function will scan all permissions from all modules and sync them to the database.
It will create new permissions if they don't exist and update existing permissions if they do.
*/

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { SyncPermissions } from "../usecases/permissions/syncPermissions";
import { CoreIoC } from '../../ioc';

export async function main() {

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
                let perms = require(filePath).default;

                if (!perms) {
                    // Try to find any export that looks like permissions
                    const exports = require(filePath);
                    const keys = Object.keys(exports);
                    for (const key of keys) {
                        if (key.endsWith('.permissions.ts')) {
                            perms = exports[key];
                            break;
                        }
                    }
                }

                if (Array.isArray(perms)) {
                    console.log(`Added ${perms.length} permissions`);
                    allPermissions.push(...perms);
                } else if (typeof perms === 'object' && perms !== null) {
                    const values = Object.values(perms) as string[];
                    console.log(`Added ${values.length} permissions from object`);
                    allPermissions.push(...values);
                } else {
                    console.log(`No default export array or object found in ${file}`);
                }
            }
        }
    }

    console.log(`Found ${allPermissions.length} permissions across modules`)

    const syncPermissionsUsecase = SyncPermissions({
        permissionRepository: CoreIoC.decorator.permissionRepository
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

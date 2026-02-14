import { ModuleMenu } from "../../modules/config/domains/entities/menu.entity";
/**
 * Filter a menu item and its children based on permissions and roles.
 */
export function filterMenu(menu: ModuleMenu, permissions: readonly string[], roles: readonly string[]): ModuleMenu | null {
    const isSuperAdmin = roles.includes("superadmin");

    // Check permissions defined on the menu item
    // If menu.permissions is undefined/empty, we assume it DOES NOT require permission (open to all), 
    // UNLESS logic dictates otherwise. Here: undefined = open.
    const hasPermission = !menu.permissions || menu.permissions.length === 0 || menu.permissions.includes("self") || menu.permissions.some(p => permissions.includes(p));
    const hasRole = !menu.roles || menu.roles.length === 0 || menu.roles.some(r => roles.includes(r));

    // If not superadmin and fails permission checks
    if (!isSuperAdmin && (!hasPermission || !hasRole)) {
        return null;
    }

    // Process children recursively
    if (menu.children) {
        const filteredChildren = menu.children
            .map(c => filterMenu(c, permissions, roles))
            .filter((c): c is ModuleMenu => c !== null);

        // If the menu item has NO route and NO children left, it should be hidden
        // This handles empty groupings
        if (!menu.route && filteredChildren.length === 0) {
            return null;
        }

        return { ...menu, children: filteredChildren };
    }

    return menu;
}

export function filterMenuByModule(menu: ModuleMenu[], roles: readonly string[], modules: readonly string[]): ModuleMenu[] {
    if (roles.includes("superadmin") || roles.includes("admin")) {
        return menu;
    }
    let filterMenus = menu.filter(m => m.permissions?.includes("self") || modules.includes(m.key));
    return filterMenus;
}
import { Elysia } from "elysia";
import { IoC } from "../../../../../ioc";

export const AuthMiddleware = new Elysia({ name: 'auth-middleware' })
    .use(IoC)
    .resolve({ as: 'global' }, async ({
        cookie: { access_token },
        sessionRepository,
        userRepository,
        roleUserRepository,
        permissionRoleRepository
    }) => {

        const token = access_token?.value;
        if (!token || typeof token !== 'string') {
            return {
                user: null,
                permissions: [] as string[]
            };
        }

        const session = await sessionRepository.findById({ id: token });

        if (!session || session.is_revoked || session.expires_at < new Date()) {
            return {
                user: null,
                permissions: [] as string[]
            };
        }


        const user = await userRepository.findById({ id: session.user_id });
        if (!user) {
            return {
                user: null,
                permissions: [] as string[]
            };
        }

        // Update last active
        await sessionRepository.updateLastActive({ id: token });

        // Fetch user permissions through roles
        const roles = await roleUserRepository.findRolesByUserId({ id: user.id });
        const permissionPromises = roles.map((role: any) => permissionRoleRepository.findPermissionsByRoleId({ role_id: role.id }));
        const permissionSets = await Promise.all(permissionPromises);

        // Flatten permissions and remove duplicates
        const permissions = Array.from(new Set(permissionSets.flat().map((p: any) => p.name)));

        return {
            user,
            permissions
        };
    })
    .macro(({ onBeforeHandle }) => ({
        permission(names: string | string[]) {
            onBeforeHandle(({ user, permissions, error }: any) => {
                const required = Array.isArray(names) ? names : [names];

                // 1. Allow guest access if 'guest' is in required permissions
                if (required.includes("guest")) return;

                // 2. Check if user is authenticated
                if (!user) return error(401, "Unauthorized");

                // 2.1 Allow access if 'anyone' is in required permissions (authenticated users only)
                if (required.includes("anyone")) return;

                // 3. Check if user has any of the required permissions
                const hasPermission = required.some((p: string) => permissions.includes(p));
                if (hasPermission) return;

                // 4. Bypass if 'role:self' is allowed (handler will perform ownership check)
                if (required.includes("role:self")) return;

                return error(403, "Forbidden: You do not have permission to perform this action");
            });
        }
    }));

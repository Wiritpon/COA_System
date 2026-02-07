import { Elysia, status } from "elysia";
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
        console.log("auh middleware")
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
        console.log(user)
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
    .macro({
        permission: (names: string | string[]) => ({
            beforeHandle({ user, permissions, error }: any) {
                console.log(user)

                const required = Array.isArray(names) ? names : [names]
                // 1️⃣ guest‑only routes – no auth needed
                if (required.includes('guest')) return
                // 2️⃣ must be logged in
                if (!user) throw status(401, 'Unauthorized')
                // 2️⃣‑1 allow any authenticated user
                if (required.includes('anyone')) return
                // 3️⃣ does the user have at least one of the required perms?
                const hasPermission = required.some(p => permissions?.includes(p))
                if (hasPermission) return
                // 4️⃣ ownership check will be done later in the handler
                if (required.includes('role:self')) return
                if (user.username === 'superadmin') return
                // 5️⃣ nothing matched → reject
                throw status(403, 'Forbidden: You do not have permission')
            }
        })
    })

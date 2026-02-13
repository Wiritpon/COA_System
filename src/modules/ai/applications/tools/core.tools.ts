import { z } from "zod";
import pgClient from "../../../../common/persistents/pgClient";
import { UserPgRepository } from "../../../core/persistents/pg/repositories/user.pg.repository";
import { createTool } from "./tool.helper";
import { UsecaseContext } from "../../../../common/utils/guard";

export const createCoreTools = (deps: {}, context: UsecaseContext) => {
    const userRepository = new UserPgRepository(pgClient);

    return {
        list_users: createTool({
            description: "ดึงรายชื่อผู้ใช้งานทั้งหมดในระบบ",
            parameters: z.object({}),
            execute: async () => {
                const users = await userRepository.findAll();
                return users.map((u: any) => ({
                    id: u.id,
                    username: u.username,
                    email: u.email,
                    created_at: u.createdAt
                }));
            },
        }),
    };
};

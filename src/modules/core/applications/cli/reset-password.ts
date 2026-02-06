import { ResetPasswordUsecase } from "../usecases/users/resetPassword";
import 'dotenv/config';
import * as p from '@clack/prompts';
import { UserSqliteRepository } from "../../persistents/sqlite/repositories/user.sqlite.repository";
import sqliteClient from "../../../../common/persistents/sqliteClient";


async function main() {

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

        console.log("Welcome to reset password cli")
        console.log("DB", DB)
        console.log("DB_FILE_NAME", DB_FILE_NAME)

        const username = await p.text({
            message: "Enter username",
            placeholder: "username"
        })

        if (p.isCancel(username)) {
            p.cancel('Operation cancelled.');
            process.exit(0);
        }

        const password = await p.password({
            message: "Enter password",
        })

        if (p.isCancel(password)) {
            p.cancel('Operation cancelled.');
            process.exit(0);
        }


        const resetPasswordUsecase = ResetPasswordUsecase({
            userRepository: new UserSqliteRepository(sqliteClient)
        })

        const result = await resetPasswordUsecase({
            username: username as string,
            password: password as string
        })

        if (result) {
            console.log("Password reset successfully")
        } else {
            console.log("Password reset failed")
        }

    }

}

main().catch(console.error)
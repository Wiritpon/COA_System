import { BaseEntity } from "../../../../common/domains/baseEntity";

export type EmailAlertSetting = BaseEntity & {
    recipientEmail: string;
}


import { BaseEntity } from "../../../../shared/types";

export type User = {
    username: string;
    email: string;
    password: string;
} & BaseEntity


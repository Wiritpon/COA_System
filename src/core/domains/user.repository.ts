import { BaseEntity } from "../../shared/domains/baseEntity";
import { IRepository } from "../../shared/repository";
import { TPaginateQuery, TPaginateResult } from "../../shared/types";
import { UserBaseEntity, UserEntity } from "./user.entity";

export interface IUserRepository extends IRepository<UserEntity> {

}

import { AnyTransaction } from "../../../../common/persistents/types"
import { SessionEntity } from "../entities/sessions.entity"

export interface ISessionRepository {
    create(session: SessionEntity, transaction?: AnyTransaction): Promise<SessionEntity>
    delete(id: string, transaction?: AnyTransaction): Promise<SessionEntity>
    findByRefreshToken(refreshToken: string, transaction?: AnyTransaction): Promise<SessionEntity | null>
    findByUserId(userId: number, transaction?: AnyTransaction): Promise<SessionEntity[]>
    findById(id: string, transaction?: AnyTransaction): Promise<SessionEntity | null>

    updateLastActive(id: string, transaction?: AnyTransaction): Promise<SessionEntity>
}
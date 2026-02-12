import { TUsecase } from "../../../../../common/types";
import { EmailAlertLogEntity } from "../../../domains/entities/email_alert_log.entity";
import { IEmailAlertLogRepository } from "../../../domains/repositories/email_alert_log.repository";
import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";

interface PaginateEmailAlertLogDeps {
    emailAlertLogRepository: IEmailAlertLogRepository;
}

export const PaginateEmailAlertLog: TUsecase<PaginateEmailAlertLogDeps, TPaginateQuery<EmailAlertLogEntity>, TPaginateResult<EmailAlertLogEntity>>
    = (deps) => async (query) => {
        return await deps.emailAlertLogRepository.paginate({ query });
    };

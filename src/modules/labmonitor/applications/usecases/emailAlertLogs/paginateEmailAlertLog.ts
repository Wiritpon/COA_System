import { TUsecase } from "../../../../../common/types";
import { EmailAlertLogEntity } from "../../../domains/entities/email_alert_log.entity";
import { IEmailAlertLogRepository } from "../../../domains/repositories/email_alert_log.repository";
import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";

interface PaginateEmailAlertLogDeps {
    emailAlertLogRepository: IEmailAlertLogRepository;
}

interface PaginateEmailAlertLogProps extends TPaginateQuery<EmailAlertLogEntity> {
    context: UsecaseContext;
}

export const PaginateEmailAlertLog: TUsecase<PaginateEmailAlertLogDeps, PaginateEmailAlertLogProps, TPaginateResult<EmailAlertLogEntity>>
    = (deps) => async (props) => {
        const guard = createGuard(props.context);
        guard.ensure("labmonitor:read");
        return await deps.emailAlertLogRepository.paginate({ query: props });
    };

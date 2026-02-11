import { TPaginateQuery, TPaginateResult, TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";

interface PaginateEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface PaginateEmailAlertSettingProps extends TPaginateQuery<EmailAlertSettingResponseDto> {
}

export const PaginateEmailAlertSetting: TUsecase<PaginateEmailAlertSettingDeps, PaginateEmailAlertSettingProps, TPaginateResult<EmailAlertSettingResponseDto>> = (deps) => async (props) => {
    let { page, limit, filter, sort, withAudit } = props;
    page = page || 1;
    limit = limit || 20;
    filter = filter || [];
    sort = sort || [];
    withAudit = withAudit || false;

    return await deps.emailAlertSettingRepository.paginate({
        query: { page, limit, filter, sort, withAudit }
    });
}

import { TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";
import { BusinessValidationError } from "../../../../../common/errors";

interface GetEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface GetEmailAlertSettingProps {
    id: number
    context: UsecaseContext
}

export const GetEmailAlertSetting: TUsecase<GetEmailAlertSettingDeps, GetEmailAlertSettingProps, EmailAlertSettingResponseDto> = (deps) => async (props) => {
    const guard = createGuard(props.context);
    guard.ensure("labmonitor:read");
    const result = await deps.emailAlertSettingRepository.findById({ id: props.id });
    if (!result) {
        throw new BusinessValidationError([
            {
                path: ['id'],
                message: 'Email alert setting not found',
                code: 'custom'
            }
        ]);
    }

    return EmailAlertSettingResponseDto.parse(result);
}

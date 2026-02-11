import { TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingUpdateDto, EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface UpdateEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface UpdateEmailAlertSettingProps {
    id: number
    dto: EmailAlertSettingUpdateDto
    userId?: number
}

export const UpdateEmailAlertSetting: TUsecase<UpdateEmailAlertSettingDeps, UpdateEmailAlertSettingProps, EmailAlertSettingResponseDto> = (deps) => async (props) => {
    const validated = await EmailAlertSettingUpdateDto.parseAsync(props.dto);

    const emailAlertSetting = await deps.emailAlertSettingRepository.findById({ id: props.id });
    if (!emailAlertSetting) {
        throw new BusinessValidationError([
            {
                path: ['id'],
                message: 'Email alert setting not found',
                code: 'custom'
            }
        ]);
    }

    const result = await deps.emailAlertSettingRepository.update({
        id: props.id,
        entity: {
            recipientEmail: validated.recipientEmail
        },
        userId: props.userId
    });

    return EmailAlertSettingResponseDto.parse(result);
}

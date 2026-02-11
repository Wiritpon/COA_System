import { TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingCreateDto, EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";

interface CreateEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface CreateEmailAlertSettingProps {
    dto: EmailAlertSettingCreateDto
    userId?: number
}

export const CreateEmailAlertSetting: TUsecase<CreateEmailAlertSettingDeps, CreateEmailAlertSettingProps, EmailAlertSettingResponseDto> = (deps) => async (props) => {
    const validated = await EmailAlertSettingCreateDto.parseAsync(props.dto);

    const result = await deps.emailAlertSettingRepository.create({
        entity: {
            recipientEmail: validated.recipientEmail
        },
        userId: props.userId
    });

    return EmailAlertSettingResponseDto.parse(result);
}

import { TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingCreateDto, EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";

interface CreateEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface CreateEmailAlertSettingProps {
    dto: EmailAlertSettingCreateDto
    context: UsecaseContext
}

export const CreateEmailAlertSetting: TUsecase<CreateEmailAlertSettingDeps, CreateEmailAlertSettingProps, EmailAlertSettingResponseDto> = (deps) => async (props) => {
    const guard = createGuard(props.context);
    guard.ensure("labmonitor:create");
    const validated = await EmailAlertSettingCreateDto.parseAsync(props.dto);

    const result = await deps.emailAlertSettingRepository.create({
        entity: {
            recipientEmail: validated.recipientEmail
        },
        userId: guard.user?.id
    });

    return EmailAlertSettingResponseDto.parse(result);
}

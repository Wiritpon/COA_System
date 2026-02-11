import { TUsecase } from "../../../../../common/types";
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository";
import { EmailAlertSettingResponseDto } from "../../dtos/email_alert_setting.dto";

interface DeleteEmailAlertSettingDeps {
    emailAlertSettingRepository: IEmailAlertSettingRepository
}

interface DeleteEmailAlertSettingProps {
    id: number
}

export const DeleteEmailAlertSetting: TUsecase<DeleteEmailAlertSettingDeps, DeleteEmailAlertSettingProps, EmailAlertSettingResponseDto> = (deps) => async (props) => {
    const result = await deps.emailAlertSettingRepository.delete({
        id: props.id
    });

    return EmailAlertSettingResponseDto.parse(result);
}

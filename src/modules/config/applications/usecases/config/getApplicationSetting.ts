import { IConfigRepository } from "../../../domains/repositories/config.repository";
import { ApplicationSettingResponseDto } from "../../dtos/application_setting.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";
import ConfigPermissions from "../../../domains/permissions/config.permissions";

interface GetApplicationSettingDeps {
    configRepository: IConfigRepository;
}

interface GetApplicationSettingProps {
    context: UsecaseContext;
}

export const GetApplicationSetting = ({ configRepository }: GetApplicationSettingDeps) => async (props: GetApplicationSettingProps) => {
    const { context } = props;
    const guard = createGuard(context);
    guard.ensure(ConfigPermissions.ConfigRead);

    const key = "APPLICATION_SETTING";
    const config = await configRepository.findByKey({ key });

    if (!config) {
        return null;
    }

    try {
        const parsedValue = JSON.parse(config.value);
        return ApplicationSettingResponseDto.parse(parsedValue);
    } catch (e) {
        console.error("Failed to parse Application Setting configuration", e);
        return null;
    }
}

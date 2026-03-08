import { z } from "zod";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";
import { IConfigRepository } from "../../../domains/repositories/config.repository";
import { ConfigTypeEnum } from "../../../domains/valueObjects/config.type";
import { ApplicationSettingUpdateDto } from "../../dtos/application_setting.dto";
import { ConfigResponseDto } from "../../dtos/config.dto";
import ConfigPermissions from "../../../domains/permissions/config.permissions";

interface SaveApplicationSettingDeps {
    configRepository: IConfigRepository;
}

interface SaveApplicationSettingProps {
    dto: z.infer<typeof ApplicationSettingUpdateDto>;
    context: UsecaseContext;
}

export const SaveApplicationSetting = ({ configRepository }: SaveApplicationSettingDeps) => async (props: SaveApplicationSettingProps) => {
    const { dto, context } = props;
    const guard = createGuard(context);
    guard.ensure(ConfigPermissions.ConfigWrite);

    const key = "APPLICATION_SETTING";

    // Check if config already exists
    const existing = await configRepository.findByKey({ key });

    const value = JSON.stringify(dto);

    if (existing) {
        // Update
        const updated = await configRepository.update({
            id: existing.id,
            entity: {
                type: ConfigTypeEnum.OBJECT,
                value: value
            },
            userId: guard.user?.id
        });
        return ConfigResponseDto.parse(updated);
    } else {
        // Create
        const created = await configRepository.create({
            entity: {
                key: key,
                type: ConfigTypeEnum.OBJECT,
                value: value
            },
            userId: guard.user?.id
        });
        return ConfigResponseDto.parse(created);
    }
}

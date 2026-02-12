import { IConfigRepository } from "../../domains/repositories/config.repository";
import { ConfigResponseDto } from "../dtos/config.dto";
import { ConfigTypeEnum } from "../../domains/valueObjects/config.type";

interface GetConfigByKeyDeps {
    configRepository: IConfigRepository;
}

interface GetConfigByKeyProps {
    key: string;
}

export const GetConfigByKey = ({ configRepository }: GetConfigByKeyDeps) => async ({ key }: GetConfigByKeyProps) => {
    const config = await configRepository.findByKey({ key });

    if (!config) {
        return null;
    }

    if (key === "SMTP") {
        try {
            const parsed = JSON.parse(config.value);
            if (parsed.auth?.pass) {
                parsed.auth.pass = "********";
            }
            config.value = JSON.stringify(parsed);
        } catch (e) {
            console.error("Failed to mask SMTP config in GetConfigByKey", e);
        }
    }

    return ConfigResponseDto.parse(config);
}

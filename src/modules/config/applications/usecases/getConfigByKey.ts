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
    return ConfigResponseDto.parse(config);
}

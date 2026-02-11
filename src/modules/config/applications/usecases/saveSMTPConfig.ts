import { z } from "zod";
import { IConfigRepository } from "../../domains/repositories/config.repository";
import { ConfigTypeEnum } from "../../domains/valueObjects/config.type";
import { SMTPDto } from "../dtos/smtp.dto";
import { ConfigResponseDto } from "../dtos/config.dto";

interface SaveSMTPConfigDeps {
    configRepository: IConfigRepository;
}

interface SaveSMTPConfigProps {
    dto: z.infer<typeof SMTPDto>;
    userId?: number;
}

export const SaveSMTPConfig = ({ configRepository }: SaveSMTPConfigDeps) => async ({ dto, userId }: SaveSMTPConfigProps) => {
    const key = "SMTP";

    // Check if SMTP config already exists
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
            userId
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
            userId
        });
        return ConfigResponseDto.parse(created);
    }
}

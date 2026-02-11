import { IConfigRepository } from "../../domains/repositories/config.repository";
import { SMTPDto } from "../dtos/smtp.dto";
import { z } from "zod";

interface GetSMTPConfigDeps {
    configRepository: IConfigRepository;
}

export const GetSMTPConfig = ({ configRepository }: GetSMTPConfigDeps) => async () => {
    const key = "SMTP";
    const config = await configRepository.findByKey({ key });

    if (!config) {
        return null;
    }

    try {
        const parsedValue = JSON.parse(config.value);
        return SMTPDto.parse(parsedValue);
    } catch (e) {
        console.error("Failed to parse SMTP configuration", e);
        return null;
    }
}

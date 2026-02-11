import { IDeviceRepository } from "../../../domains/repositories/device.repository"

interface HealthCheckDeps {
    deviceRepository: IDeviceRepository
}
interface HelathCheckProps {
    minutes: number
}
export const HealthCheck = ({ deviceRepository }: HealthCheckDeps) => {
    return async ({ minutes }: HelathCheckProps) => {

        deviceRepository.healthCheck({ minutes })

    }
}
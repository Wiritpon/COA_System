import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { TPaginateQuery } from "../../../../../common/types";
import { DeviceSensorDataEntity } from "../../../domains/entities/device_sensor_data.entity";
import { BusinessValidationError } from "../../../../../common/errors";
import z from "zod";
import * as XLSX from 'xlsx';


interface DeviceSensorDataExcelExportDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository;
}
interface DeviceSensorDataExcelExportProps extends TPaginateQuery<DeviceSensorDataEntity> {

}

export const DeviceSensorDataExcelExport = (deps: DeviceSensorDataExcelExportDeps) => async (props: DeviceSensorDataExcelExportProps) => {

    const { data } = await deps.deviceSensorDataRepository.paginate({ query: props });

    //transform part
    const finalTransform = data
    //export part

    if (finalTransform.length === 0) {
        throw new BusinessValidationError([
            {
                code: "custom",
                message: "No data to export",
            }
        ] as z.core.$ZodSuperRefineIssue[]);
    }

    const ws = XLSX.utils.json_to_sheet(finalTransform);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

    return buffer
}
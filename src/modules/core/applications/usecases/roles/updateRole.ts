import z from "zod";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { RoleUpdateDto, RoleResponseDto } from "../../dtos/role.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface UpdateRoleDeps {
    roleRepository: IRoleRepository
}

interface UpdateRoleProps {
    id: number
    dto: RoleUpdateDto
}

export const UpdateRole = ({ roleRepository }: UpdateRoleDeps) => async ({ id, dto }: UpdateRoleProps) => {

    const validate = await RoleUpdateDto.parseAsync(dto)
    const issues = [] as z.core.$ZodSuperRefineIssue[]

    return await roleRepository.transaction(async (transaction) => {
        const existingRole = await roleRepository.findByName(validate.name, transaction)

        if (existingRole && existingRole.id !== id) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }

        const role = await roleRepository.update(id, validate, transaction)
        return RoleResponseDto.parse(role)
    })
}

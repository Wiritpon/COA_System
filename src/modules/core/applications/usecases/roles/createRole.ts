import z from "zod";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { RoleCreateDto, RoleResponseDto } from "../../dtos/role.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface CreateRoleDeps {
    roleRepository: IRoleRepository
}

interface CreateRoleProps {
    dto: RoleCreateDto
}

export const CreateRole = ({ roleRepository }: CreateRoleDeps) => async ({ dto }: CreateRoleProps) => {

    const validate = await RoleCreateDto.parseAsync(dto)
    const issues = [] as z.core.$ZodSuperRefineIssue[]

    return await roleRepository.transaction(async (transaction) => {
        const existingRole = await roleRepository.findByName(validate.name, transaction)

        if (existingRole) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }

        const role = await roleRepository.create(validate, transaction)
        return RoleResponseDto.parse(role)
    })
}

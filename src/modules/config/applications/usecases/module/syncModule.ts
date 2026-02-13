import { ModulePgRepository } from "../../../persistents/pg/repositories/module.pg.repository";

interface Props {
    keys: string[];
}

interface Deps {
    moduleRepository: ModulePgRepository;
}

export const SyncModulesUsecase = (deps: Deps) => async (props: Props) => {
    return await deps.moduleRepository.syncActivateModules({ keys: props.keys });
}
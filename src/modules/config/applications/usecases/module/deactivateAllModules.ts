import { IModuleRepository } from "../../../domains/repositories/module.repository";

interface deps {
    moduleRepository: IModuleRepository;
}

interface props {

}

export const DeactivateAllModulesUsecase = (deps: deps) => async (props: props) => {
    await deps.moduleRepository.resetActiveAllModule({});
}
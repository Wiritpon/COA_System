import { IModuleRepository } from "../../../domains/repositories/module.repository";

interface deps {
    moduleRepository: IModuleRepository;
}

interface props {

}

export const GetActiveModulesUsecase = (deps: deps) => (props: props) => {
    return deps.moduleRepository.getActiveModules({});
}
import { IModuleRepository } from "../../../domains/repositories/module.repository";

interface deps {
    moduleRepository: IModuleRepository;
}

interface props {
    key: string;
    transaction?: any;
}

export const ActivateModuleUsecase = (deps: deps) => async (props: props) => {
    await deps.moduleRepository.activateModuleByKey({
        key: props.key,
        transaction: props.transaction
    })
}   
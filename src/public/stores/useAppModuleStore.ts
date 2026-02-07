import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { moduleMenus } from '../config/moduleMenus'
import { ModuleMenu } from '../common/menu'

interface AppModuleState {
    currentModuleKey: string
    setModuleKey: (key: string) => void
    moduleMenus: ModuleMenu[]
}

export const useAppModuleStore = create<AppModuleState>()(
    persist(
        (set) => ({
            currentModuleKey: 'system', // default module
            setModuleKey: (key) => set({ currentModuleKey: key }),
            moduleMenus: moduleMenus
        }),
        {
            name: 'app-module-storage', // name of the item in the storage (must be unique)
        }
    )
)

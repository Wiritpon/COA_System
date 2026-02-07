type MenuChildrenOrNot =
    | { children: ModuleMenu[]; route?: never }
    | { route: string; children?: never }

export type ModuleMenu = {
    key: string
    name: string
    icon: React.ComponentType<{ size?: number; className?: string }>
} & MenuChildrenOrNot
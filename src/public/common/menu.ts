export type ModuleMenu = {
    key: string
    name: string
    icon: React.ComponentType<{ size?: number; className?: string }>
    route?: string
    description?: string
    color?: string
    children?: ModuleMenu[]
}
const registry: Record<string, any> = {};

export const registerClass = (name: string, cls: any) => {
    registry[name] = cls;
};

export const getClass = (name: string) => {
    return registry[name];
};



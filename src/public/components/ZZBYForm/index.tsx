import { Checkbox, CheckboxGroup, Input, Spinner } from "@heroui/react";
import { client } from "../../../client";
import { useQuery } from "@tanstack/react-query";


export interface ZZBYFormInputProps {
    form: any
    name: string
    label: string
    placeholder?: string
    type?: string
    isReadOnly?: boolean

    queryFn?: () => Promise<any>
    mapFn?: (data: any) => { label: string, value: string }
    valueMapFn?: (data: any) => string
}


export function ZZBYFormFieldInput({ form, name, label, placeholder, type = 'text', isReadOnly = false }: ZZBYFormInputProps) {

    const getMessage = (field: any) => {
        if (field.state.meta.errors)
            return field.state.meta.errors[0]?.message ?? ''
        return ''
    }

    const getIsInvalid = (field: any) => {
        return field.state.meta.isTouched && !!field.state.meta.errors.length
    }

    return (
        <form.Field
            name={name}
            children={(field: any) => {
                const value = field.state.value;
                const safeValue = (typeof value === 'string' || typeof value === 'number') ? String(value) : '';

                return (
                    <Input
                        isReadOnly={isReadOnly}
                        label={label}
                        placeholder={placeholder}
                        value={safeValue}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        type={type}
                        isInvalid={getIsInvalid(field)}
                        errorMessage={getMessage(field)} />
                );
            }}
        />
    )
}

export function ZZBYFieldCheckBoxGroup({ form, name, label, isReadOnly = false, queryFn, mapFn }: ZZBYFormInputProps) {
    if (!queryFn || !mapFn) {
        return null
    }
    const query = useQuery({
        queryKey: [`${name}_options`],
        queryFn: async () => {
            const res = await queryFn();
            return res;
        },
    })

    if (query.isLoading) {
        return <Spinner />
    }

    const data = (query.data as any)?.data || []
    const options = Array.isArray(data) ? data.map(mapFn) : []

    return (
        <form.Field name={name}>
            {(field: any) => {
                const value = field.state.value;
                const selectedIds = Array.isArray(value)
                    ? value.map(id => {
                        if (id === null || id === undefined) return "";
                        if (typeof id === 'object') return "";
                        return String(id);
                    })
                    : [];

                return (
                    <CheckboxGroup
                        label={label}
                        isReadOnly={isReadOnly}
                        value={selectedIds}
                        onValueChange={(values) => {
                            field.handleChange(values.map(v => Number(v)));
                        }}
                        isInvalid={field.state.meta.isTouched && !!field.state.meta.errors.length}
                        errorMessage={field.state.meta.isTouched && field.state.meta.errors[0]?.toString()}
                    >
                        {options.map((option: any, index: number) => (
                            <Checkbox key={`${option.value}-${index}`} value={option.value}>
                                {option.label}
                            </Checkbox>
                        ))}
                    </CheckboxGroup>
                );
            }}
        </form.Field>
    )
}

interface ZZBYRoleCheckboxInputProps {
    form: any;
    name: string;
}

export function ZZBYRoleCheckboxInput({ form, name }: ZZBYRoleCheckboxInputProps) {

    return (
        <ZZBYFieldCheckBoxGroup
            form={form}
            name={name}
            label="Select Roles"
            queryFn={() => client.api.roles.get()}
            mapFn={
                (item: any) => {
                    const label = item?.name ?? item?.label ?? (item != null ? String(item) : '');
                    const value = String(item?.id ?? item?.value ?? (item != null ? String(item) : ''));
                    return { label, value };
                }
            }
        />
    )
}
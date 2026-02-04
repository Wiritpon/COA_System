import { Input } from "@heroui/react"

export interface FilterTextInputProps {
    formObj: any
    name: string,
    label: string,
    mutate: () => void
}

export function FilterTextInput({ formObj, name, label, mutate }: FilterTextInputProps) {
    return (<formObj.Field name={name}
        children={(field: any) => {
            return <Input
                label={label}
                size="sm"
                type="text"
                value={field.state.value as string}
                onChange={(e) => {
                    formObj.setFieldValue(name, e.target.value)
                    mutate()
                }}
            />
        }
        }
    />)
}
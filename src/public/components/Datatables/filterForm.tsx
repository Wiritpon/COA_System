import { DateRangePicker, Input } from "@heroui/react"
import { getLocalTimeZone, parseAbsolute, toCalendarDate } from "@internationalized/date"

export interface FilterTextInputProps {
    formObj: any
    name: string,
    label: string,
    mutate: () => void
}

export type FilterFormWidgets = "text" | "dateRange"

export type FilterFormDefs = {
    widget: FilterFormWidgets
    label: string
    name: string
}

export const filterForMapping: Record<FilterFormWidgets, (props: FilterTextInputProps) => React.ReactNode> = {
    text: FilterTextInput,
    dateRange: FilterDateRangeInput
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


export function FilterDateRangeInput({ formObj, name, label, mutate }: FilterTextInputProps) {

    const cvtDateRangeToArray = (dateRange: any) => {
        if (!dateRange) return [];
        return [
            dateRange.start.toDate(getLocalTimeZone()).toISOString(),
            dateRange.end.toDate(getLocalTimeZone()).toISOString(),
        ]
    };

    const cvtArrayISOStringToDateRange = (dateRange: string[]): any => {
        if (!dateRange || dateRange.length < 2 || !dateRange[0] || !dateRange[1]) {
            return null;
        }
        try {
            return {
                start: toCalendarDate(parseAbsolute(dateRange[0], getLocalTimeZone())),
                end: toCalendarDate(parseAbsolute(dateRange[1], getLocalTimeZone())),
            }
        } catch (e) {
            console.error('Failed to parse date range:', e);
            return null;
        }
    }

    return (
        <formObj.Field
            name={name}
            children={(field: any) => {
                return (
                    <DateRangePicker
                        size='sm'
                        hideTimeZone
                        aria-label={label}
                        label={label}
                        value={field.state.value && Array.isArray(field.state.value) ? cvtArrayISOStringToDateRange(field.state.value) : null}
                        onChange={(value) => {
                            formObj.setFieldValue(name, cvtDateRangeToArray(value))
                            mutate()
                        }}

                        onBlur={() => {
                            // mutate();
                        }}
                    />
                );
            }}
        />
    )
}


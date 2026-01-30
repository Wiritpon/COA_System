export type TPaginateResult<T> = {
    data: T[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export type TFilterOperator = "=" | "!=" | ">" | "<" | ">=" | "<=" | "like" | "ilike" | "in" | "not in" | "between"
//filter query support key,operator,value
export type TFilterQuery<T> = Array<{
    key: keyof T;
    operator: TFilterOperator;
    value: string;
}>;

//sort query 
export type TSortQuery<T> = Array<{
    key: keyof T;
    order: 'asc' | 'desc';
}>;

export type TPaginateQuery<T> = {
    page: number;
    limit: number;
    filter?: TFilterQuery<T>;
    sort?: TSortQuery<T>;
}






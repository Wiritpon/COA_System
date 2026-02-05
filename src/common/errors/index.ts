import z from "zod";

export class BusinessValidationError extends Error {
    constructor(public issues: z.core.$ZodSuperRefineIssue[]) {
        super(issues[0]?.message || "Validation Failed");
        this.name = "BusinessValidationError";
    }
}

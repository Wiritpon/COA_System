import z from "zod";

export class BusinessValidationError extends Error {
    // Use the same structure as ZodIssue
    constructor(public issues: z.core.$ZodSuperRefineIssue[]) {
        super("Validation Failed");
        this.name = "BusinessValidationError";
    }
}

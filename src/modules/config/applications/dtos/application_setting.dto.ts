import { z } from "zod";

export const ApplicationSettingResponseDto = z.object({
    name: z.string().min(1, "Application name is required"),
    description: z.string().nullable(),
    version: z.string().nullable(),
    logoUrl: z.string().nullable(),
    faviconUrl: z.string().nullable(),
    copyright: z.string().nullable(),
})

export const ApplicationSettingUpdateDto = z.object({
    name: z.string().min(1, "Application name is required"),
    description: z.string().nullable().optional(),
    version: z.string().nullable().optional(),
    logoUrl: z.string().nullable().optional(),
    faviconUrl: z.string().nullable().optional(),
    copyright: z.string().nullable().optional(),
})

export type ApplicationSettingResponseDto = z.infer<typeof ApplicationSettingResponseDto>
export type ApplicationSettingUpdateDto = z.infer<typeof ApplicationSettingUpdateDto>

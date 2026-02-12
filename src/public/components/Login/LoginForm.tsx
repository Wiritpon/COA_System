import { Alert, Button, Card, CardBody, CardHeader, Input } from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { client } from "../../../client";
import { setElysiaErrors } from "../../utils";
import { loginDto } from "../../../modules/core/applications/dtos/auth.dto";
import { useNavigate } from "react-router";
import { useState } from "react";



import { useHealthCheck } from "../../providers/HealthCheckProvider";

export default function LoginForm() {
    const { isOnline, isLoading: isHealthLoading, error: healthError } = useHealthCheck();
    const queryClient = useQueryClient()
    const navigate = useNavigate()

    const [formError, setFormError] = useState<string | null>(null)


    const loginMutation = useMutation({
        mutationFn: async (credentials: z.infer<typeof loginDto>) => {
            if (!isOnline) {
                setFormError("Server is currently unreachable.")
                return;
            }
            const res = await client.api.login.post(credentials)
            if (res.status === 200) {
                return res.data
            }

            if (res.status === 422) {
                setElysiaErrors(form, res.error)
                return;
            }

            if (res.status === 401) {
                setFormError(res.error?.value.message ?? "Unknown Error")
                return false;
            }

            setFormError(res.error?.value.message ?? "Unknown Error")
            throw new Error(res.error?.value.message)
        },
        onSuccess: (data) => {
            if (data) {
                navigate('/')
            }
        },
        onError: (error) => {
            console.error(error)
        }
    })

    const form = useForm({
        defaultValues: {
            email: "",
            password: "",
        },
        validators: {
            // onSubmit: loginDto,
        },
        onSubmit: async ({ value }) => {
            setFormError(null)
            if (!isOnline) {
                setFormError("Cannot connect to server. Please check your connection.")
                return;
            }
            await loginMutation.mutateAsync(value)
        },
    })

    return (
        <Card className="min-w-[80%] md:min-w-[60%] lg:min-w-[40%]">
            <CardHeader>
                Login
            </CardHeader>
            <CardBody>
                <form onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit(e)
                }} className="flex flex-col gap-4">
                    {!isOnline && !isHealthLoading && (
                        <Alert color="danger" title="Server Offline">
                            <div className="flex flex-col gap-1">
                                <span>Cannot connect to the server. Please ensure the backend is running.</span>
                                {healthError && (
                                    <span className="text-xs opacity-80">
                                        Error: {healthError.message?.toLowerCase().includes("failed to fetch")
                                            ? "Cannot connect to server"
                                            : (healthError.message || "Connection Refused")}
                                    </span>
                                )}
                            </div>
                        </Alert>
                    )}
                    {formError && (
                        <Alert color="danger">
                            {formError.toLowerCase().includes("failed to fetch")
                                ? "Cannot connect to server"
                                : formError}
                        </Alert>
                    )}
                    <form.Field name="email"
                        children={(field) => (
                            <Input
                                label="Email or Username"
                                type="text"
                                placeholder="Enter your email or username"
                                value={field.state.value}
                                isInvalid={field.state.meta.errors.length > 0}
                                disabled={!isOnline && !isHealthLoading}
                                errorMessage={field.state.meta.errors.length > 0
                                    ? field.state.meta.errors.map((error: any) => error?.message).join("<br/>")
                                    : undefined
                                }
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    />
                    <form.Field name="password"
                        children={(field) => (
                            <Input
                                label="Password"
                                type="password"
                                placeholder="Enter your password"
                                value={field.state.value}
                                isInvalid={field.state.meta.errors.length > 0}
                                disabled={!isOnline && !isHealthLoading}
                                errorMessage={field.state.meta.errors.length > 0
                                    ? field.state.meta.errors.map((error: any) => error?.message).join("<br/>")
                                    : undefined
                                }
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                        )}
                    />

                    <Button
                        type="submit"
                        isDisabled={(!isOnline && !isHealthLoading) || loginMutation.isPending}
                        isLoading={loginMutation.isPending || isHealthLoading}
                    >
                        {isHealthLoading ? "Checking Server..." : (isOnline ? "Login" : "Server Offline")}
                    </Button>
                </form>
            </CardBody>
        </Card >
    )
}
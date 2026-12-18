import { registerSchema } from "@/schemas/RegisterSchema"
import { useForm } from "@tanstack/react-form"
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field"
import { Input } from "./ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./ui/input-group"
import { useState } from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { Button } from "./ui/button"
import type { RegisterDTO } from "@/types/AuthType"
import { useAuth } from "@/context/AuthContext"
import { useNavigate } from "react-router"
import OAuthButtons from "./OAuthButtons"

export default function RegisterForm(){
    const [showPassword, setShowPassword] = useState<Boolean>(false)
    const registerMutation  = useAuth().authRegister()
    const navigate = useNavigate()
    
    const form = useForm({
        defaultValues: {
            name: "",
            email: "",
            password: ""
        } as RegisterDTO,
        validators: {
            onSubmit: registerSchema
        },
        onSubmit: async({ value }) => {
            await registerMutation.mutate(value, {
                onSuccess: () => navigate("/")
            })
        }
    })
    
    return (
        <div className="flex flex-col gap-4">
        <form 
            id="register-form"
            onSubmit={(e) => {
                e.preventDefault()
                form.handleSubmit()
            }}
        >
            <FieldGroup>
                <form.Field
                    name="name"
                    children={(field) => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        
                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Nome<span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input 
                                    id={field.name} 
                                    name={field.name}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    aria-invalid={isInvalid}
                                    placeholder="Digite seu nome"
                                    autoComplete="name"
                                    required
                                />
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        )
                    }}
                />
                <form.Field
                    name="email"
                    children={(field) => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        
                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel htmlFor={field.name}>
                                    E-mail<span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input 
                                    id={field.name} 
                                    name={field.name}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    aria-invalid={isInvalid}
                                    placeholder="Digite seu e-mail"
                                    autoComplete="email"
                                    required
                                />
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        )
                    }}
                />
                <form.Field
                    name="password"
                    children={(field) => {
                        const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                        
                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Senha<span className="text-destructive">*</span>
                                </FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id={field.name} 
                                        name={field.name}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        aria-invalid={isInvalid}
                                        placeholder="Crie uma senha"
                                        autoComplete="new-password"
                                        type= {showPassword ? "text" : "password"}
                                        required
                                    />
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                                            onClick={() => setShowPassword(!showPassword)}
                                            size="icon-xs"
                                            type="button"
                                        >
                                            {showPassword ? (
                                            <EyeOffIcon aria-hidden="true" />
                                            ) : (
                                            <EyeIcon aria-hidden="true" />
                                            )}
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                </InputGroup>
                                
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        )
                    }}
                />
                <div className="flex justify-end">
                    <Field><Button type="submit" form="register-form" className="cursor-pointer" disabled={registerMutation.isPending}>{registerMutation.isPending ? "Criando conta..." : "Criar conta"}</Button></Field>
                </div>
            </FieldGroup>
        </form>
        <OAuthButtons />
        </div>
    )
}

import { api, AUTH_UPDATED_EVENT, NAME_KEY, refreshAccessToken, TOKEN_EXPIRY_KEY, TOKEN_KEY } from "@/services/api";
import type { LoginDTO, AuthResponse, RegisterDTO } from "@/types/AuthType";
import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextInterface {
    token: string | null
    name: string | null
    updateName: (name: string) => void
    authRegister: () => UseMutationResult<AuthResponse, Error, RegisterDTO, unknown>
    authLogin: () => UseMutationResult<AuthResponse, Error, LoginDTO, unknown>
    logout: () => void
    isLoggedIn: () => boolean
}

interface PropsContext { children: React.ReactNode }

const AuthContext = createContext<AuthContextInterface>({} as AuthContextInterface)

export const AuthProvider = ({ children }: PropsContext) => {
    const [token, setToken] = useState<string | null>(null);
    const [name, setName] = useState<string | null>(null);
    const [isReady, setIsReady] = useState<boolean>(false)

    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);
        const name = localStorage.getItem(NAME_KEY);

        if(token && name){
            setToken(token)
            setName(name)
        }

        setIsReady(true)
    }, [])

    useEffect(() => {
        const syncAuth = () => {
            setToken(localStorage.getItem(TOKEN_KEY))
            setName(localStorage.getItem(NAME_KEY))
        }

        window.addEventListener(AUTH_UPDATED_EVENT, syncAuth)
        return () => window.removeEventListener(AUTH_UPDATED_EVENT, syncAuth)
    }, [])

    useEffect(() => {
        if (!token) return

        const expiry = Number(localStorage.getItem(TOKEN_EXPIRY_KEY))
        if (!expiry) return

        const timeout = window.setTimeout(async () => {
            try {
                await refreshAccessToken()
            } catch {
                logout()
            }
        }, Math.max(expiry - Date.now() - 120_000, 0))

        return () => window.clearTimeout(timeout)
    }, [token])

    function saveAuth(data: AuthResponse) {
        localStorage.setItem(TOKEN_KEY, data.token)
        localStorage.setItem(NAME_KEY, data.name)
        localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + data.expiresIn))
        setToken(data.token)
        setName(data.name)
    }

    async function login(credentials: LoginDTO): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>("/auth/login", credentials)
        
        if(response.status == 200) {
            saveAuth(response.data)
        }

        return response.data
    }

    function authLogin(){
        return useMutation({
                mutationFn: login,
        })
    }

    async function register(credentials: RegisterDTO): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>("/auth/register", credentials)
        
        if(response.status == 200) {
            saveAuth(response.data)
        }

        return response.data
    }

    function authRegister(){
        return useMutation({
                mutationFn: register,
        })
    }

    const isLoggedIn = () => {
        return localStorage.getItem(TOKEN_KEY) !== null
    }

    const updateName = (newName: string) => {
        localStorage.setItem(NAME_KEY, newName)
        setName(newName)
    }

    const logout = () => {
        void api.get("/auth/logout").catch(() => undefined)
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(NAME_KEY);
        localStorage.removeItem(TOKEN_EXPIRY_KEY);
        setToken(null)
        setName(null)
    }

    return (
        <AuthContext.Provider value={{ token, name, updateName, authLogin, logout, isLoggedIn, authRegister }}>
            {isReady ? children : null}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a AuthProvider");

  return context;
};

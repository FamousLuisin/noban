import axios from "axios"

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _refreshRetried?: boolean
  }
}

export const TOKEN_KEY = "NobanToken"
export const NAME_KEY = "NobanName"
export const TOKEN_EXPIRY_KEY = "NobanTokenExpiry"
export const AUTH_UPDATED_EVENT = "noban:auth-updated"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
})

let refreshRequest: Promise<{ token: string; name: string }> | null = null

export async function refreshAccessToken(): Promise<{ token: string; name: string }> {
  if (!refreshRequest) {
    refreshRequest = api.get<{ token: string; expiresIn: number; name: string }>("/auth/refresh")
      .then(({ data }) => {
        localStorage.setItem(TOKEN_KEY, data.token)
        localStorage.setItem(NAME_KEY, data.name)
        localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + data.expiresIn))
        window.dispatchEvent(new Event(AUTH_UPDATED_EVENT))
        return { token: data.token, name: data.name }
      })
      .finally(() => { refreshRequest = null })
  }

  return refreshRequest
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const isAuthRequest = request?.url?.startsWith("/auth/")

    if (error.response?.status !== 401 || !request || request._refreshRetried || isAuthRequest) {
      return Promise.reject(error)
    }

    request._refreshRetried = true

    try {
      const { token } = await refreshAccessToken()
      request.headers.Authorization = `Bearer ${token}`
      return api(request)
    } catch (refreshError) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(NAME_KEY)
      localStorage.removeItem(TOKEN_EXPIRY_KEY)
      return Promise.reject(refreshError)
    }
  }
)

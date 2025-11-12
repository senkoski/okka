// Configuração centralized da API para integração com backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  body?: any
  headers?: Record<string, string>
  token?: string
}

// Função genérica para fazer requisições à API
export async function apiCall<T>(endpoint: string, options: ApiOptions = {}): Promise<ApiResponse<T>> {
  const { method = "GET", body, headers = {}, token } = options

  try {
    const url = `${API_BASE_URL}${endpoint}`
    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      ...headers,
    }

    // Adicionar token se fornecido ou existir no localStorage
    const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("auth_token") : null)
    if (authToken) {
      defaultHeaders["Authorization"] = `Bearer ${authToken}`
    }

    const response = await fetch(url, {
      method,
      headers: defaultHeaders,
      body: body ? JSON.stringify(body) : undefined,
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "Erro na requisição",
      }
    }

    return {
      success: true,
      data: data.data || data,
    }
  } catch (error) {
    console.error(`[API] Erro na chamada ${endpoint}:`, error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    }
  }
}

// API de Autenticação
export const authApi = {
  login: (identifier: string, senha: string) =>
    apiCall<{ user: any; accessToken: string; refreshToken: string }>("/auth/login", {
      method: "POST",
      body: { identifier, senha },
    }),

  refresh: (refreshToken: string) =>
    apiCall<{ accessToken: string }>("/auth/refresh", {
      method: "POST",
      body: { refreshToken },
    }),

  me: () => apiCall<any>("/auth/me", { method: "GET" }),

  logout: () =>
    apiCall("/auth/logout", {
      method: "POST",
    }),
}

// API de Usuários
export const usersApi = {
  getUsers: () => apiCall<any[]>("/usuarios", { method: "GET" }),

  getUser: (id: string) => apiCall<any>(`/usuarios/${id}`, { method: "GET" }),

  createUser: (data: any) =>
    apiCall<any>("/usuarios", {
      method: "POST",
      body: data,
    }),

  updateUser: (id: string, data: any) =>
    apiCall<any>(`/usuarios/${id}`, {
      method: "PUT",
      body: data,
    }),

  deleteUser: (id: string) =>
    apiCall(`/usuarios/${id}`, {
      method: "DELETE",
    }),
}

// API de Empresas
export const companiesApi = {
  getCompanies: () => apiCall<any[]>("/empresas", { method: "GET" }),

  getCompany: (id: string) => apiCall<any>(`/empresas/${id}`, { method: "GET" }),

  createCompany: (data: any) =>
    apiCall<any>("/empresas", {
      method: "POST",
      body: data,
    }),

  updateCompany: (id: string, data: any) =>
    apiCall<any>(`/empresas/${id}`, {
      method: "PUT",
      body: data,
    }),
}

// API de Produtos
export const productsApi = {
  getProducts: () => apiCall<any[]>("/produtos", { method: "GET" }),

  getAlerts: () => apiCall<any[]>("/produtos/alertas", { method: "GET" }),

  getProduct: (id: string) => apiCall<any>(`/produtos/${id}`, { method: "GET" }),

  createProduct: (data: any) =>
    apiCall<any>("/produtos", {
      method: "POST",
      body: data,
    }),

  updateProduct: (id: string, data: any) =>
    apiCall<any>(`/produtos/${id}`, {
      method: "PUT",
      body: data,
    }),

  deleteProduct: (id: string) =>
    apiCall(`/produtos/${id}`, {
      method: "DELETE",
    }),
}

// API de Notas Fiscais
export const invoicesApi = {
  getInvoices: () => apiCall<any[]>("/notas", { method: "GET" }),

  getInvoice: (id: string) => apiCall<any>(`/notas/${id}`, { method: "GET" }),

  uploadInvoice: (xml: File) => {
    const formData = new FormData()
    formData.append("xml", xml)

    return fetch(`${API_BASE_URL}/notas/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      body: formData,
    }).then((res) => res.json())
  },

  updateInvoice: (id: string, data: any) =>
    apiCall<any>(`/notas/${id}`, {
      method: "PUT",
      body: data,
    }),

  deleteInvoice: (id: string) =>
    apiCall(`/notas/${id}`, {
      method: "DELETE",
    }),
}

// API de Notificações
export const notificationsApi = {
  getNotifications: () => apiCall<any[]>("/notifications", { method: "GET" }),

  markAsRead: (id: string) =>
    apiCall(`/notifications/${id}/read`, {
      method: "POST",
    }),

  markAllAsRead: () =>
    apiCall("/notifications/read-all", {
      method: "POST",
    }),
}

// API de Atividades
export const activitiesApi = {
  getActivities: (limit = 50, offset = 0) =>
    apiCall<any[]>(`/activities?limit=${limit}&offset=${offset}`, { method: "GET" }),
}

// API de Dashboard
export const dashboardApi = {
  getStats: () => apiCall<any>("/dashboard/stats", { method: "GET" }),

  getRecentActivities: () => apiCall<any[]>("/dashboard/recent-activities", { method: "GET" }),

  getTopProducts: () => apiCall<any[]>("/dashboard/top-products", { method: "GET" }),

  getStockAlerts: () => apiCall<any[]>("/dashboard/stock-alert", { method: "GET" }),
}

// API de Categorias
export const categoriesApi = {
  getCategories: () => apiCall<any[]>("/categorias", { method: "GET" }),
}

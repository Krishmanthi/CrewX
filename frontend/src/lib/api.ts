export interface User {
  name: string;
  email: string;
  role: string;
  permissions: string[];
  expiresAt?: number;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Unable to reach CrewX. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error || 'The request failed. Please try again.', response.status);
  }
  if (!data) throw new Error('Unexpected server response. Please try again.');
  return data as T;
}

export const authApi = {
  login: (email: string, password: string, rememberDevice: boolean) =>
    request<{ user: User; message: string }>('/login', {
      method: 'POST', body: JSON.stringify({ email, password, rememberDevice }),
    }),
  me: () => request<User>('/me'),
  logout: () => request<{ message: string }>('/logout', { method: 'POST' }),
};

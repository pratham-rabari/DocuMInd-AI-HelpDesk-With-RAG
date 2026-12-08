const API_URL = 'http://localhost:5000/api/auth';

export type RegisterInput = {
userName: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

type RegisterResponse = {
  role: 'user' | 'admin';
};

type LoginResponse = {
  role: 'user' | 'admin';
};

export const register = async (input: RegisterInput): Promise<RegisterResponse> => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'app',
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error ?? `Registration failed (${response.status}).`);
  }

  return result;
};

export const login = async (input: LoginInput): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'app',
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error ?? `Login failed (${response.status}).`);
  }

  return result;
};
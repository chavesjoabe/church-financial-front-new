import { AuthService } from './authService';

// Use for authenticated requests: a 401 means the session is invalid or expired.
export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init);

  if (response.status === 401) {
    AuthService.logout();
    window.location.assign('/login');
  }

  return response;
}

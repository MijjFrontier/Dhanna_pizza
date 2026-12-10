export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    // Detrás de Nginx / Minikube Ingress / AWS CloudFront en puerto estándar, usar mismo origen
    if (window.location.port === '8080' || window.location.port === '' || window.location.port === '80' || window.location.port === '443') {
      return '/api';
    }
    // En desarrollo local con `next dev` (puerto 3000), apuntar al API Gateway local
    return `${window.location.protocol}//${window.location.hostname}:8080/api`;
  }

  return process.env.INTERNAL_API_URL || 'http://127.0.0.1:8080/api';
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;
    try {
      const data = await response.json();
      if (data?.error) message = data.error;
    } catch {
      // Ignorar si la respuesta no es JSON
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

import { API_BASE_URL, API_KEY } from './config';
export async function api(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options, headers: {'Content-Type':'application/json','x-api-key':API_KEY,...options.headers}
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Erro na API');
  return data;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | Record<string, unknown>
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers)
  let body: BodyInit | undefined

  if (isBodyInit(options.body)) {
    body = options.body
  } else if (options.body) {
    body = JSON.stringify(options.body)
  }

  if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    body,
    headers,
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

function isBodyInit(body: RequestOptions['body']): body is BodyInit {
  return body instanceof FormData || body instanceof Blob || typeof body === 'string' || body instanceof URLSearchParams
}

async function getErrorMessage(response: Response) {
  try {
    const payload = await response.json()

    if (typeof payload.message === 'string') {
      return payload.message
    }

    if (typeof payload.title === 'string') {
      return payload.detail ? `${payload.title} ${payload.detail}` : payload.title
    }
  } catch {
    return `Erro ${response.status} ao acessar a API.`
  }

  return `Erro ${response.status} ao acessar a API.`
}

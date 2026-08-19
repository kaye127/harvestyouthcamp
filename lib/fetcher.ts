export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function fetcher<T = unknown>(url: string): Promise<T> {
  const response = await fetch(url)
  const data = await response.json()

  if (!response.ok) {
    throw new ApiError(data?.error ?? "Request failed.", response.status)
  }

  return data
}

export async function apiRequest<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  const data = await response.json()

  if (!response.ok) {
    throw new ApiError(data?.error ?? "Request failed.", response.status)
  }

  return data
}

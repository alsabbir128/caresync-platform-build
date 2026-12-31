export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  const data = (await response.json().catch(() => ({}))) as T & { error?: string }
  if (!response.ok) {
    throw new Error(data.error ?? 'Something went wrong while loading data.')
  }
  return data
}

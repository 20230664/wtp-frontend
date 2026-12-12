export function isAdminFromToken(
  accessToken: string | null | undefined,
): boolean {
  if (!accessToken) return false
  try {
    const payloadBase64 = accessToken.split('.')[1]
    if (!payloadBase64) return false

    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    const payload = JSON.parse(jsonPayload)
    return payload?.app_metadata?.role === 'ADMIN'
  } catch {
    return false
  }
}
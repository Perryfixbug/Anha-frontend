const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const handleLogout = async () => {
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'DELETE',
      credentials: 'include',
    })
  } catch {
    // ignore
  }
  window.location.href = '/login'
}

export const hasPermission = (
  permission: string,
  userPermissions?: string[],
): boolean => {
  if (!userPermissions) return false
  return userPermissions.includes(permission)
}

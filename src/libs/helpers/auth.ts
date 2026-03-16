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
  // Giữ nguyên trang hiện tại, chỉ refresh trạng thái auth
  window.location.reload()
}

export const hasPermission = (
  permission: string,
  userPermissions?: string[],
): boolean => {
  if (!userPermissions) return false
  return userPermissions.includes(permission)
}

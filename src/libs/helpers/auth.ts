import { deleteCookie } from "cookies-next"

import { ACCESS_TOKEN, USER_PERMISSIONS } from "@/configs/cookies-keys"
import { navigateTo } from "./router"

export const handleLogout = () => {
  deleteCookie(ACCESS_TOKEN)
  deleteCookie(USER_PERMISSIONS)
  navigateTo("/login", { replace: true })
}

export const hasPermission = (
  permission: string,
  userPermissions?: string[]
): boolean => {
  if (!userPermissions) return false
  return userPermissions.includes(permission)
}

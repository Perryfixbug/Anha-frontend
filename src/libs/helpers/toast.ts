import { Id, toast, ToastContent, ToastOptions } from "react-toastify"

const defaultOptions = {
  delay: 100, // delay to fix toast disappears immediately after router.push
}

export const toastSuccess = <TData = unknown>(
  content: ToastContent<TData>,
  options?: ToastOptions<TData> | undefined
): Id => {
  return toast(content, {
    ...defaultOptions,
    autoClose: 10000,
    className: `${options?.className}`,
    ...options,
    type: "success",
  } as ToastOptions<TData>)
}

export const toastInfo = <TData = unknown>(
  content: ToastContent<TData>,
  options?: ToastOptions<TData> | undefined
): Id => {
  return toast(content, {
    ...defaultOptions,
    ...options,
    type: "info",
  } as ToastOptions<TData>)
}

export const toastWarning = <TData = unknown>(
  content: ToastContent<TData>,
  options?: ToastOptions<TData> | undefined
): Id => {
  return toast(content, {
    ...defaultOptions,
    ...options,
    type: "warning",
  } as ToastOptions<TData>)
}

export const toastError = <TData = unknown>(
  content: ToastContent<TData>,
  options?: ToastOptions<TData> | undefined
): Id => {
  return toast(content, {
    ...defaultOptions,
    ...options,
    type: "error",
  } as ToastOptions<TData>)
}

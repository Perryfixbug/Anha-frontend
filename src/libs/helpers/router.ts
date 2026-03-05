export function navigateTo(
  url: string,
  options?: { replace?: boolean; scroll?: boolean }
) {
  if (options?.replace) {
    window.history.replaceState(null, "", url)
  } else {
    window.history.pushState(null, "", url)
  }
}

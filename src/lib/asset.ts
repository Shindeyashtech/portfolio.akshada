/** Resolve a /public path so it works on any base URL (root, sub-folder, GitHub Pages). */
export const asset = (path: string) => (/^(https?:|data:|blob:)/.test(path) ? path : import.meta.env.BASE_URL + path.replace(/^\//, ''))
export const FONT_DISPLAY = asset('fonts/playfair-600.woff')
export const FONT_BODY = asset('fonts/lora-400.woff')
export const FONT_SCRIPT = asset('fonts/yellowtail-400.woff')

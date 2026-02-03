export const SERVER_PORT = process.env.SERVER_PORT || 3000
export const SERVER_HOST = process.env.SERVER_HOST || "localhost"
export const SERVER_PROTOCOL = process.env.SERVER_PROTOCOL || "http"
export const SERVER_URL = `${SERVER_PROTOCOL}://${SERVER_HOST}:${SERVER_PORT}`

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
export const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";
export const uploadUrl = (path: string) => `${API_URL}/uploads/${path}`;

export const SERVER = "http://localhost:5001";

export function imgSrc(url) {
  if (url && url.startsWith("/uploads/")) return `${SERVER}${url}`;
  return url;
}
export const defaults = {
  recipient: "Tyla, my love",
  sender: "Your husband always...Satish",
  theme: "lavender",
  intro: "I just want a chance to say this properly.",
  hurt: "I know I hurt you and I take responsibility for that. In life, I never wanted to hurt you and I will try to never do it again. I want to listen and understand how I can do better. I love you.",
  care: "You mean so much to me. I want to and will do better, not just say sorry. I will become a better partner and a better person for you.",
  sorry: "I will make it up to you, one little step at a time.",
  letter:
    "I am truly sorry. I will show you through my actions how much you mean to me.",
  celebration: "Thank you for hearing me out.",
  photos: [],
};
export const limits = {
  recipient: 60,
  sender: 60,
  intro: 300,
  hurt: 500,
  care: 500,
  sorry: 500,
  letter: 4000,
  celebration: 500,
};
export function safeImage(s) {
  return (
    typeof s === "string" &&
    s.length <= 350000 &&
    ((/^(https:\/\/[^\s]+|\/assets\/[a-zA-Z0-9._/-]+)$/.test(s) &&
      !s.includes("..")) ||
      /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(s))
  );
}
export function normalize(input = {}, base = defaults) {
  const out = { ...defaults, ...base };
  for (const [k, max] of Object.entries(limits)) {
    if (typeof input[k] === "string" && input[k].trim())
      out[k] = input[k].trim().slice(0, max);
  }
  out.theme = ["lavender", "rose", "sky"].includes(input.theme)
    ? input.theme
    : out.theme;
  out.photos = Array.isArray(input.photos)
    ? input.photos.filter(safeImage).slice(0, 6)
    : out.photos;
  return out;
}
export function encodeStory(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(normalize(s)));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192)
    bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeStory(token) {
  if (!token || token.length > 3000000 || !/^[\w-]+$/.test(token))
    throw Error("Invalid story link");
  const bin = atob(token.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw Error("Invalid story");
  return normalize(data);
}

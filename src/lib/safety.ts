import { z } from "zod";

/** Longest message the offer checker accepts. */
export const OFFER_TEXT_MAX = 2000;

export const OfferInput = z.object({ text: z.string().trim().min(20).max(OFFER_TEXT_MAX) });

export type OfferReview = { ok: true; reply: string } | { ok: false; reason: "limit" | "unavailable" };

export type RiskLevel = "none" | "caution" | "high";
export type Flag = { id: string; text: string; weight: number };

const OFFER_RULES: { id: string; test: RegExp; text: string; weight: number }[] = [
  {
    id: "payment",
    test: /\b(registration|security|processing|training|joining|laptop|kit|verification|refundable|document)\s+(fees?|deposit|charges?|amount)\b|\bpay(ment)?\b.{0,40}\b(to confirm|before joining|to proceed|to activate|to start)\b|\b(pay|send|transfer|deposit)\s+(rs\.?|inr|₹)\s?\d/i,
    text: "It asks you to pay money. A genuine employer never charges you to get hired, trained or equipped.",
    weight: 3,
  },
  {
    id: "secrets",
    test: /\b(otp|cvv|upi pin|atm pin|card number|net ?banking|password)\b/i,
    text: "It asks for an OTP, PIN, card or banking password. Nobody hiring you needs these, ever.",
    weight: 3,
  },
  {
    id: "documents",
    test: /\b(aadhaar|aadhar|pan card|bank (account|details|passbook)|passport copy)\b/i,
    text: "It asks for identity or bank documents before you have a signed offer from a company you have verified.",
    weight: 2,
  },
  {
    id: "no-interview",
    test: /\b(no interview|without (an |any )?interview|directly selected|you (are|have been) (selected|shortlisted)|congratulations)\b/i,
    text: "It says you are selected without a real interview or even an application.",
    weight: 2,
  },
  {
    id: "easy-money",
    test: /\b(earn|income|salary|payout)\b.{0,40}(per day|daily|\/ ?day|per hour|weekly)|\b(like|review|rate|subscribe)\b.{0,30}\b(videos?|products?|hotels?|channels?|apps?)\b|\bpart[- ]time\b.{0,40}\b(earn|₹|rs)/i,
    text: "It promises easy daily money for small tasks such as liking, rating or reviewing. This is a common task scam.",
    weight: 2,
  },
  {
    id: "crypto",
    test: /\b(crypto|usdt|bitcoin|gift cards?|recharge|prepaid task|investment plan)\b/i,
    text: "It mentions crypto, gift cards, recharges or prepaid tasks. Real salaries are not paid or unlocked this way.",
    weight: 2,
  },
  {
    id: "urgency",
    test: /\b(urgent(ly)?|immediately|within \d+ (hours?|minutes?|hrs?|mins?)|limited (seats|slots|vacanc)|last chance|today only|act now|hurry|offer expires)\b/i,
    text: "It rushes you. Pressure to act right now is used to stop you from checking the facts.",
    weight: 1,
  },
  {
    id: "chat-only",
    test: /\b(whatsapp|telegram)\b/i,
    text: "It moves the hiring to WhatsApp or Telegram instead of a company email address or careers page.",
    weight: 1,
  },
  {
    id: "free-mail",
    test: /@(gmail|yahoo|outlook|hotmail|rediffmail|proton(mail)?)\.(com|in|me)\b/i,
    text: "The contact uses a free personal email address rather than the company's own domain.",
    weight: 1,
  },
  {
    id: "short-link",
    test: /\b(bit\.ly|tinyurl\.com|t\.me|wa\.me|cutt\.ly|rb\.gy|is\.gd|shorturl\.at|forms\.gle)\//i,
    text: "It hides where a link goes behind a short link or sends you to a form outside the company's site.",
    weight: 1,
  },
];

function levelFor(flags: Flag[]): RiskLevel {
  const score = flags.reduce((sum, f) => sum + f.weight, 0);
  return score >= 3 ? "high" : score > 0 ? "caution" : "none";
}

/** Looks for the warning signs that fake job and internship offers share. Runs in the browser only. */
export function scanOffer(text: string): { level: RiskLevel; flags: Flag[] } {
  const flags = OFFER_RULES.filter((r) => r.test.test(text)).map(({ id, text: t, weight }) => ({ id, text: t, weight }));
  return { level: levelFor(flags), flags };
}

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rb.gy", "is.gd", "shorturl.at", "goo.gl", "ow.ly", "t.ly"];
const RISKY_TLDS = ["zip", "mov", "xyz", "top", "click", "tk", "ml", "ga", "cf", "gq", "work", "rest", "buzz", "icu", "cam"];
const TWO_PART_SUFFIXES = ["co.in", "org.in", "net.in", "ac.in", "gov.in", "edu.in", "nic.in", "co.uk", "com.au"];
const BRANDS: Record<string, string[]> = {
  google: ["google.com", "google.co.in", "withgoogle.com"],
  linkedin: ["linkedin.com"],
  naukri: ["naukri.com"],
  internshala: ["internshala.com"],
  amazon: ["amazon.com", "amazon.in", "amazon.jobs"],
  microsoft: ["microsoft.com"],
  paytm: ["paytm.com"],
  infosys: ["infosys.com"],
  wipro: ["wipro.com"],
  whatsapp: ["whatsapp.com"],
  instagram: ["instagram.com"],
  mentorwise: ["mentorwiseai.store"],
};

function registrable(host: string): string {
  const parts = host.split(".");
  const lastTwo = parts.slice(-2).join(".");
  return TWO_PART_SUFFIXES.includes(lastTwo) ? parts.slice(-3).join(".") : lastTwo;
}

export type LinkCheck = { valid: false } | { valid: true; host: string; level: RiskLevel; flags: Flag[] };

/** Reads a web address for the tricks phishing links use. It never opens the link. */
export function checkLink(raw: string): LinkCheck {
  const value = raw.trim();
  if (!value || /\s/.test(value)) return { valid: false };
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return { valid: false };
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!["http:", "https:"].includes(url.protocol) || !host.includes(".")) return { valid: false };
  const flags: Flag[] = [];
  const add = (id: string, text: string, weight: number) => flags.push({ id, text, weight });
  const domain = registrable(host);
  const tld = host.split(".").pop() ?? "";

  if (url.username || url.password) add("at-sign", "There is an @ before the real address. Everything before it is a decoy; the site you would open is the part after it.", 3);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add("ip", "The address is a bare number instead of a name. Real companies do not send links like this.", 3);
  if (host.split(".").some((p) => p.startsWith("xn--"))) add("lookalike-letters", "It uses look-alike letters from another alphabet to imitate a familiar name.", 3);
  for (const [brand, official] of Object.entries(BRANDS)) {
    if (host.includes(brand) && !official.includes(domain)) {
      add("brand", `It uses the name “${brand}” but the site it opens is ${domain}, which is not that brand's official address.`, 3);
      break;
    }
  }
  if (SHORTENERS.includes(domain)) add("short", "It is a short link, so you cannot see where it really goes. Ask the sender for the full address.", 1);
  if (RISKY_TLDS.includes(tld)) add("tld", `It ends in .${tld}, an ending that is cheap to register and often used for throwaway scam sites.`, 1);
  if (url.protocol === "http:") add("http", "It is not encrypted (http, not https). Never type a password or card number on it.", 1);
  if (host.split(".").length > 4) add("deep", "It has many dots before the real site name, a way to push the true address out of view.", 1);
  if ((host.match(/-/g) ?? []).length >= 3) add("hyphens", "The name is stitched together with several hyphens, which genuine brand addresses rarely are.", 1);
  if (/\b(login|verify|kyc|secure|update|wallet|reward|bonus)\b/.test(host.replace(/[.-]/g, " "))) add("bait", "The name itself contains bait words such as login, verify, KYC or reward.", 1);

  return { valid: true, host: domain, level: levelFor(flags), flags };
}

const COMMON = ["password", "123456", "12345678", "qwerty", "abc123", "india123", "welcome", "iloveyou", "admin", "letmein", "111111", "000000", "password1", "pass@123", "admin@123", "welcome@123", "krishna", "sairam", "qwerty123"];

export type PasswordScore = { score: 0 | 1 | 2 | 3 | 4; label: string; tips: string[] };

/** Rates a password from 0 (very weak) to 4 (very strong). Runs in the browser only. */
export function scorePassword(password: string): PasswordScore {
  const labels = ["Very weak", "Weak", "Okay", "Strong", "Very strong"] as const;
  const tips: string[] = [];
  if (!password) return { score: 0, label: labels[0], tips: ["Type a password to check it."] };
  const lower = password.toLowerCase();
  const pool = (/[a-z]/.test(password) ? 26 : 0) + (/[A-Z]/.test(password) ? 26 : 0) + (/\d/.test(password) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(password) ? 32 : 0);
  let bits = password.length * Math.log2(Math.max(pool, 2));
  const common = COMMON.some((c) => lower === c || (c.length >= 6 && lower.includes(c)));
  if (common) { bits = Math.min(bits, 12); tips.push("It contains one of the most-guessed passwords. Start again with something unrelated."); }
  if (/(.)\1{2,}/.test(password)) { bits *= 0.7; tips.push("Avoid repeating the same character."); }
  if (/(?:0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf)/i.test(password)) { bits *= 0.7; tips.push("Avoid keyboard runs and sequences like 1234 or qwer."); }
  if (/(19|20)\d{2}/.test(password)) { bits *= 0.85; tips.push("Years and birthdays are easy to guess."); }
  if (password.length < 12) tips.push("Make it at least 12 characters. Length matters more than symbols.");
  if (pool < 62) tips.push("Mix capital letters, small letters and numbers.");
  const score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  if (score >= 3 && tips.length === 0) tips.push("Good. Use it for one account only and turn on two-step sign-in.");
  return { score, label: labels[score], tips };
}

/** How many times a password appears in known leaks, from a range response and the hash's last 35 characters. */
export function breachCount(rangeBody: string, suffix: string): number {
  const wanted = suffix.toUpperCase();
  for (const line of rangeBody.split("\n")) {
    const [hash, count] = line.trim().split(":");
    if (hash?.toUpperCase() === wanted) return Number.parseInt(count ?? "0", 10) || 0;
  }
  return 0;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?-_";

/** A random password without look-alike characters (no 0/O, 1/l/I). Call from the browser only. */
export function generatePassword(length: number): string {
  const size = Math.min(40, Math.max(12, Math.round(length)));
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  while (out.length < size) {
    const bytes = crypto.getRandomValues(new Uint8Array(size * 2));
    for (const b of bytes) {
      if (b < limit && out.length < size) out += ALPHABET[b % ALPHABET.length] ?? "";
    }
  }
  return out;
}

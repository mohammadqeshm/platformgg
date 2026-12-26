export const fa = (n: number, digits = 0) =>
  n.toLocaleString("fa-IR", { maximumFractionDigits: digits });

export function compact(n: number) {
  if (n >= 1_000_000) return `${fa(n / 1_000_000, 1)} میلیون`;
  if (n >= 10_000) return `${fa(Math.round(n / 1000))} هزار`;
  return fa(n);
}

export const toman = (n: number) => `${fa(n)} تومان`;

export function ago(t: number) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return "همین حالا";
  if (s < 3600) return `${fa(Math.floor(s / 60))} دقیقه پیش`;
  if (s < 86_400) return `${fa(Math.floor(s / 3600))} ساعت پیش`;
  if (s < 86_400 * 30) return `${fa(Math.floor(s / 86_400))} روز پیش`;
  if (s < 86_400 * 365) return `${fa(Math.floor(s / (86_400 * 30)))} ماه پیش`;
  return `${fa(Math.floor(s / (86_400 * 365)))} سال پیش`;
}

export const jalali = (t: number) =>
  new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long", year: "numeric" }).format(t);

export function duration(sec: number) {
  if (sec < 60) return `${fa(Math.round(sec))} ثانیه`;
  if (sec < 3600) return `${fa(Math.round(sec / 60))} دقیقه`;
  return `${fa(sec / 3600, 1)} ساعت`;
}

/** رقم فارسی و عربی را لاتین می‌کند تا ورودی کاربر قابل پردازش شود. */
export const latinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** یکسان‌سازی برای جست‌وجو: ي/ك عربی، نیم‌فاصله و اعراب */
export const normalize = (s: string) =>
  latinDigits(s)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[\u200c\s]+/g, "")
    .toLowerCase();

export const uid = (p = "x") => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

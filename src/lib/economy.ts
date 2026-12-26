import type { PlanId } from "./types";

/** همهٔ قواعد پول در یک جا؛ برای تغییر درصدها فقط همین فایل را عوض کنید. */
export const ECONOMY = {
  /** تخفیف خریدار وقتی کد دعوت دارد */
  buyerDiscount: 0.1,
  /** سهم معرف از مبلغ پرداخت‌شده */
  referrer: 0.3,
  /** سهم سازنده وقتی فروش از لینک معرف آمده */
  devWithRef: 0.55,
  /** سهم سازنده در فروش مستقیم */
  devDirect: 0.8,
  minWithdraw: 50_000,
  adSeconds: 5,
  trialSeconds: 90,
  refDays: 7,
} as const;

export function quote(price: number, hasRef: boolean) {
  const discount = hasRef ? Math.round((price * ECONOMY.buyerDiscount) / 100) * 100 : 0;
  const paid = price - discount;
  const commission = hasRef ? Math.round(paid * ECONOMY.referrer) : 0;
  const devShare = Math.round(paid * (hasRef ? ECONOMY.devWithRef : ECONOMY.devDirect));
  return { price, discount, paid, commission, devShare, platform: paid - commission - devShare };
}

export const PLANS: { id: PlanId; name: string; days: number; price: number; note: string }[] = [
  { id: "month", name: "یک‌ماهه", days: 30, price: 79_000, note: "برای امتحان" },
  { id: "season", name: "سه‌ماهه", days: 90, price: 199_000, note: "ماهی ۶۶ هزار تومان" },
  { id: "year", name: "یک‌ساله", days: 365, price: 690_000, note: "ماهی ۵۷ هزار تومان" },
];

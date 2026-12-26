export type CategoryId =
  | "action"
  | "horror"
  | "adventure"
  | "racing"
  | "space"
  | "puzzle"
  | "strategy"
  | "survival";

export type Access = "free" | "paid" | "plus";
export type GameStatus = "published" | "pending" | "rejected";

export interface Palette {
  ground: string;
  accent: string;
  onAccent: string;
}

export interface Game {
  id: string;
  title: string;
  tagline: string;
  description: string;
  url: string;
  poster: string;
  posterXl?: string;
  clip?: string;
  shots: string[];
  categories: CategoryId[];
  access: Access;
  /** تومان؛ فقط برای بازی‌های پولی */
  price: number;
  palette?: Partial<Palette>;
  /** نقطهٔ تمرکز پوستر در قاب‌های عریض */
  focus?: string;
  devId: string;
  devName: string;
  status: GameStatus;
  rejectReason?: string;
  createdAt: number;
  controls?: { desktop?: string; touch?: string };
  session?: string;
  sizeKb?: number;
  featured?: boolean;
  external?: boolean;
  /** آمار پایهٔ نمایشی؛ رویدادهای واقعی مرورگر به آن اضافه می‌شود */
  base: { plays: number; rating: number; votes: number; saves: number };
  board?: { name: string; score: number }[];
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: "player" | "admin";
  code: string;
  hue: number;
  wallet: number;
  plusUntil?: number;
  createdAt: number;
  bio?: string;
}

export interface Review {
  id: string;
  gameId: string;
  userId: string;
  userName: string;
  hue: number;
  stars: number;
  text: string;
  createdAt: number;
}

export interface PlayStat {
  userId: string;
  gameId: string;
  count: number;
  seconds: number;
  best: number;
  lastAt: number;
}

export interface Purchase {
  id: string;
  userId: string;
  gameId: string;
  price: number;
  paid: number;
  refUserId?: string;
  commission: number;
  devShare: number;
  at: number;
}

export type TxKind = "topup" | "purchase" | "plus" | "commission" | "sale" | "withdraw" | "refund";

export interface Tx {
  id: string;
  userId: string;
  kind: TxKind;
  amount: number;
  note: string;
  at: number;
}

export interface Click {
  id: string;
  refUserId: string;
  gameId: string;
  at: number;
}

export interface Withdrawal {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  sheba: string;
  status: "waiting" | "paid" | "rejected";
  at: number;
}

export interface Notice {
  id: string;
  userId: string;
  text: string;
  href?: string;
  at: number;
  read: boolean;
}

export type PlanId = "month" | "season" | "year";

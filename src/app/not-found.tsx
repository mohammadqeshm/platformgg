import Link from "next/link";
import { Mark } from "@/components/marks";

export default function NotFound() {
  return (
    <div className="grid min-h-[80dvh] place-items-center px-6 text-center">
      <div className="grid justify-items-center gap-5">
        <Mark className="size-24 text-accent" />
        <h1 className="text-4xl font-black sm:text-6xl">این در به جایی باز نمی‌شود</h1>
        <p className="text-mute">آدرس را دوباره نگاه کن یا از خانه شروع کن.</p>
        <Link href="/" className="btn btn-main btn-lg">برگشت به خانه</Link>
      </div>
    </div>
  );
}

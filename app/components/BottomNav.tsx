"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();

  const navItem = (href: string, label: string) => {
    const active = pathname === href;

    return (
      <Link
        key={href}
        href={href}
        className="relative flex-1 text-center py-4 transition duration-300"
      >
        {/* Активный glow */}
        {active && (
          <div className="absolute inset-0 bg-lime-500/10 rounded-2xl blur-md animate-pulse pointer-events-none"></div>
        )}

        {/* Индикатор сверху */}
        {active && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] bg-lime-400 rounded-full shadow-lg shadow-lime-400/50"></div>
        )}

        <span
          className={`relative text-sm font-semibold transition ${
            active
              ? "text-lime-400"
              : "text-gray-400 hover:text-white"
          }`}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 px-4 pb-4">
      <div className="backdrop-blur-xl bg-[#0b1220]/80 border border-lime-500/20 rounded-2xl flex justify-around items-center shadow-2xl shadow-lime-500/10">

        {navItem("/", "Главная")}
        {navItem("/tournaments", "Турниры")}
        {navItem("/profile", "Профиль")}

      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Home() {
  const [tournaments, setTournaments] = useState<any[]>([]);
const router = useRouter();

useEffect(() => {
  fetch("/api/tournaments")
    .then(res => res.json())
    .then(data => {
      setTournaments(data);
    });
}, []);

  return (
    <div className="min-h-screen bg-[#0b1220] text-white">
      
      
      {/* HEADER */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-green-500/20">
        <div className="flex items-center gap-2">
          <div className="bg-lime-400 text-black p-2 rounded-lg font-bold">
            🏆
          </div>
          <span className="text-lime-400 font-bold text-lg">
            Game<span className="text-cyan-400">Set</span>
          </span>
        </div>

        <div className="border border-lime-400 px-4 py-1 rounded-lg text-lime-400 font-semibold">
          $1,250
        </div>
      </div>

      {/* HERO */}
      <div className="px-6 py-12 text-center relative">

        <div className="inline-block bg-lime-400/10 text-lime-400 px-4 py-1 rounded-full mb-6 border border-lime-400/30">
          ⚡ СЕЗОН 2026 УЖЕ НАЧАЛСЯ
        </div>

        <h1 className="text-5xl font-bold leading-tight">
          Game
          <br />
          <span className="text-lime-400">Set</span>
          <br />
          <span className="text-cyan-400">Dominance</span>
        </h1>

        <p className="text-gray-400 mt-6 max-w-xl mx-auto">
          Играй в своё удовольствие, повышай свой уровень и сражайся с сильнейшими.
        </p>

        <div className="mt-8 flex flex-col gap-4 items-center">
          <Link
            href="/profile"
            className="bg-lime-400 text-black font-bold px-8 py-3 rounded-xl shadow-lg shadow-lime-400/30 hover:scale-105 transition"
          >
            Начать играть
          </Link>

          <Link
  href="/tournaments"
  className="border border-lime-500 text-lime-400 px-6 py-3 rounded-xl font-semibold inline-block"
>
  Игры и турниры
</Link>
        </div>
      </div>

      {/* STATS */}
      <div className="px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-[#111a2e] p-6 rounded-2xl border border-green-500/20">
            <p className="text-gray-400">Активные турниры</p>
            <p className="text-lime-400 text-3xl font-bold mt-2">12</p>
          </div>

          <div className="bg-[#111a2e] p-6 rounded-2xl border border-green-500/20">
            <p className="text-gray-400">Игроки клуба</p>
            <p className="text-cyan-400 text-3xl font-bold mt-2">22</p>
          </div>

          <div className="bg-[#111a2e] p-6 rounded-2xl border border-green-500/20">
            <p className="text-gray-400">Призовой фонд</p>
            <p className="text-lime-400 text-3xl font-bold mt-2">5-20к</p>
          </div>

        </div>
      </div>

      {/* UPCOMING */}
<div className="px-6 pb-32">

  <h2 className="text-2xl font-bold mt-16 mb-8">
    Предстоящие турниры
  </h2>

  <div className="space-y-6">

    {tournaments.length === 0 && (
      <p className="text-gray-400">Турниров пока нет</p>
    )}

    {tournaments.map((t) => (
      <div
        key={t.id}
        className="bg-[#111a2e] p-6 rounded-2xl border border-lime-500/20"
      >
        <h3 className="text-xl font-bold mb-2">
          {t.title}
        </h3>

        <p className="text-gray-400">
          {new Date(t.date).toLocaleDateString()} • {t.location}
        </p>

        <p className="text-gray-400 mt-2">
          Формат: {t.format} | {t.genderType}
        </p>

        <div className="flex justify-between items-center mt-4">
          <p className="text-lime-400 font-semibold">
            Призовой фонд: {t.prizePool} ₸
          </p>

          <button
            onClick={() => router.push(`/tournaments/${t.id}`)}
            className="bg-lime-500 text-black px-5 py-2 rounded-xl font-semibold hover:scale-105 transition"
          >
            Подробнее
          </button>
        </div>
      </div>
    ))}

  </div>
</div>
    </div>
  );
}
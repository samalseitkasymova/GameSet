"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/tournaments")
      .then((res) => res.json())
      .then((data) => setTournaments(data));
  }, []);

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-6">

      <h1 className="text-2xl font-bold mb-8 text-lime-400">
        🏆 Турниры
      </h1>

      <div className="space-y-6">
        {tournaments.map((t) => (
          <div
            key={t.id}
            className="bg-[#111a2e] p-6 rounded-2xl border border-lime-500/20"
          >
            <div className="flex justify-between items-center">

              <div>
                <h2 className="text-xl font-bold">{t.title}</h2>

                <p className="text-gray-400 mt-1">
                  {new Date(t.date).toLocaleDateString()}
                </p>

                <p className="text-sm text-gray-400 mt-1">
                  Формат: {t.format} | {t.genderType}
                </p>

                <p className="text-lime-400 font-semibold mt-2">
                  Взнос: {t.entryFee} ₸
                </p>
              </div>

              <button
                onClick={() => router.push(`/tournaments/${t.id}`)}
                className="bg-cyan-500 text-black px-4 py-2 rounded-lg font-semibold"
              >
                Подробнее
              </button>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

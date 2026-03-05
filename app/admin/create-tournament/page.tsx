"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateTournament() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    date: "",
    location: "",
    format: "SINGLE",
    genderType: "MIX",
    maxPlayers: "",
    entryFee: "",
    prizePool: "",
  });

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const res = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      alert("Турнир создан!");
      router.push("/profile"); // возвращаемся в профиль админа
    } else {
      alert("Ошибка создания турнира");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-6">
      <div className="max-w-xl mx-auto bg-[#111a2e] p-8 rounded-2xl">

        <h2 className="text-2xl font-bold mb-6 text-lime-400">
          Создать турнир
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            placeholder="Название турнира"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />

          <input
            type="datetime-local"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.date}
            onChange={(e) =>
              setForm({ ...form, date: e.target.value })
            }
            required
          />

          <input
            placeholder="Адрес / Локация"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.location}
            onChange={(e) =>
              setForm({ ...form, location: e.target.value })
            }
            required
          />

          <select
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.format}
            onChange={(e) =>
              setForm({ ...form, format: e.target.value })
            }
          >
            <option value="SINGLE">Одиночка</option>
            <option value="DOUBLE">Парный</option>
          </select>

          <select
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.genderType}
            onChange={(e) =>
              setForm({ ...form, genderType: e.target.value })
            }
          >
            <option value="MIX">Микс</option>
            <option value="MALE">Мужской</option>
            <option value="FEMALE">Женский</option>
          </select>

          <input
            type="number"
            placeholder="Макс. игроков"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.maxPlayers}
            onChange={(e) =>
              setForm({ ...form, maxPlayers: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Взнос ($)"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.entryFee}
            onChange={(e) =>
              setForm({ ...form, entryFee: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Призовой фонд ($)"
            className="w-full bg-black border border-lime-500/40 rounded-lg px-4 py-3"
            value={form.prizePool}
            onChange={(e) =>
              setForm({ ...form, prizePool: e.target.value })
            }
            required
          />

          <button
            type="submit"
            className="w-full bg-lime-500 text-black py-3 rounded-xl font-bold mt-4"
          >
            Создать турнир
          </button>

        </form>
      </div>
    </div>
  );
}

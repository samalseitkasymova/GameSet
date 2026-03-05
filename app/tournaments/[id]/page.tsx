"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function TournamentDetails() {
  const { id } = useParams();
  const [tournament, setTournament] = useState<any>(null);
  const [message, setMessage] = useState("");

const loadTournament = async () => {
  const res = await fetch(`/api/tournaments/${id}`);
  const data = await res.json();
  setTournament(data);
};

const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
  const loadUser = async () => {
    const res = await fetch("/api/me");
    const data = await res.json();
    setUserId(data.id);
  };

  if (id) {
    loadTournament();
    loadUser();
  }
}, [id]);

const handleRegister = async () => {
  const res = await fetch(`/api/tournaments/${id}/register`, {
    method: "POST",
  });
  const data = await res.json();
  if (res.ok) {
    setMessage("Вы зарегистрировались на турнир");
    await loadTournament();
  } else {
    setMessage(data.error || "Ошибка регистрации");
  }
};

const handleLeave = async () => {
  await fetch(`/api/tournaments/${id}/leave`, {
    method: "POST",
  });
  await loadTournament(); // 🔥 ОБЯЗАТЕЛЬНО
};


  if (!tournament) {
    const isRegistered = tournament.registrations?.some(
  (r: any) => r.user.id === userId
);
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Загрузка...
      </div>
    );
  }

  const isRegistered =
  tournament?.registrations?.some((r: any) => r.user?.id === userId) ?? false;

  const statusColor =
    tournament.status === "DRAFT"
      ? "bg-gray-500/20 text-gray-400"
      : tournament.status === "OPEN"
      ? "bg-lime-500/20 text-lime-400"
      : tournament.status === "CLOSED"
      ? "bg-yellow-500/20 text-yellow-400"
      : tournament.status === "IN_PROGRESS"
      ? "bg-cyan-500/20 text-cyan-400"
      : "bg-purple-500/20 text-purple-400";

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-6 pb-32">

      {/* TITLE */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-lime-400">
          {tournament.title}
        </h1>

        <span className={`px-4 py-1 rounded-full text-sm font-semibold ${statusColor}`}>
          {tournament.status}
        </span>
      </div>

      {/* MAIN CARD */}
      <div className="bg-[#111a2e] p-6 rounded-2xl space-y-4 border border-lime-500/20">

        <p>📅 Дата: {new Date(tournament.date).toLocaleString()}</p>
        <p>📍 Локация: {tournament.location}</p>
        <p>🎾 Формат: {tournament.format}</p>
        <p>👥 Тип: {tournament.genderType}</p>
        <p>👤 Макс игроков: {tournament.maxPlayers}</p>
        <p>💰 Взнос: {tournament.entryFee} ₸</p>
        <p className="text-lime-400 font-semibold">
          🏆 Призовой фонд: {tournament.prizePool} ₸
        </p>

        {/* PLAYER COUNTER */}
        <p className="text-gray-400 mt-4">
          Игроки: {tournament.registrations?.length || 0} / {tournament.maxPlayers}
        </p>

        {/* REGISTER BUTTON */}
        {tournament.status === "OPEN" ? (
          <button
            onClick={handleRegister}
            className="w-full bg-lime-500 hover:bg-lime-600 transition text-black py-3 rounded-xl font-bold mt-6"
          >
            Подать заявку
          </button>
        ) : (
          <button
            disabled
            className="w-full bg-gray-600 text-gray-300 py-3 rounded-xl font-bold mt-6 cursor-not-allowed"
          >
            Регистрация закрыта
          </button>
        )}

        {/* PARTNER BUTTON */}
{isRegistered && (
  <button
    className="w-full bg-cyan-500 hover:bg-cyan-600 transition text-black py-3 rounded-xl font-bold mt-3"
  >
    Выбрать напарника
  </button>
)}


      </div>

      {/* PARTICIPANTS */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Участники</h2>

        {tournament.registrations?.length === 0 ? (
          <p className="text-gray-400">
            Пока никто не зарегистрирован
          </p>
        ) : (
          <div className="space-y-4">
            {tournament.registrations.map((reg: any) => (
              <div
                key={reg.id}
                className="bg-[#111a2e] p-4 rounded-xl flex justify-between items-center border border-lime-500/20"
              >
                <div className="flex items-center gap-4">
  
  {/* АВАТАР */}
  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-lime-500">
    {reg.user.photo ? (
      <img
        src={reg.user.photo}
        alt={reg.user.name}
        className="w-full h-full object-cover"
      />
    ) : (
      <div className="w-full h-full bg-gray-700 flex items-center justify-center text-xl">
        🎾
      </div>
    )}
  </div>

  {/* ИНФО */}
  <div>
    <p className="font-semibold">{reg.user.name}</p>
    <p className="text-sm text-gray-400">
      NTRP: {reg.user.ntrp}
    </p>
    <p className="text-sm text-gray-400">
      Пол: {reg.user.gender === "MALE" ? "Мужской" : "Женский"}
    </p>
  </div>

</div>

                <div className="text-right space-y-2">

                  <div className="px-3 py-1 rounded-full text-xs bg-cyan-600">
                    Заявка подана
                  </div>

                  {reg.paymentStatus === "CONFIRMED" && (
                    <div className="px-3 py-1 rounded-full text-xs bg-lime-600">
                      ✅ Оплачено
                    </div>
                  )}

                  {reg.paymentStatus === "PENDING" && (
                    <div className="px-3 py-1 rounded-full text-xs bg-yellow-500 text-black">
                      ⏳ Проверяется
                    </div>
                  )}

                  {reg.paymentStatus === "NOT_PAID" && (
                    <div className="px-3 py-1 rounded-full text-xs bg-red-600">
                      ❌ Не оплачено
                    </div>
                  )}

                  {reg.paymentStatus === "REJECTED" && (
                    <div className="px-3 py-1 rounded-full text-xs bg-gray-600">
                      ❌ Отклонено
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {message && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

    <div className="bg-[#111a2e] p-8 rounded-2xl border border-lime-500/30 w-[400px] text-center">

      <h2 className="text-xl font-bold mb-4 text-lime-400">
        Уведомление
      </h2>

      <p className="text-gray-300 mb-6">
        {message}
      </p>

      <button
        onClick={() => setMessage("")}
        className="bg-lime-500 text-black px-6 py-2 rounded-xl font-bold hover:scale-105 transition"
      >
        OK
      </button>

    </div>
  </div>
)}

    </div>
  );
}
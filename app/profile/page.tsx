"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const NTRP_VALUES = Array.from({ length: 13 }, (_, i) => 1 + i * 0.25);

export default function Profile() { 
  const [user, setUser] = useState<any>(null);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [myTournaments, setMyTournaments] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  const [form, setForm] = useState<any>({
    name: "",
    age: "",
    gender: "",
    ntrp: "",
    photo: "",
  });

  const [copied, setCopied] = useState<string | null>(null);

const copyToClipboard = (text: string, type: string) => {
  navigator.clipboard.writeText(text);
  setCopied(type);

  setTimeout(() => {
    setCopied(null);
  }, 2000);
};

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onloadend = () => {
    const base64String = reader.result as string;

    // 🔥 мгновенно обновляем аватар
    setForm((prev: any) => ({
      ...prev,
      photo: base64String,
    }));
  };

  reader.readAsDataURL(file);
};

  const [cancelId, setCancelId] = useState<string | null>(null);

  /* ============================= */
  /* 🔥 LOAD USER                  */
  /* ============================= */

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => {
        setUser(data);

        if (data.role === "ADMIN") {
          loadTournaments();
        } else {
          loadMyTournaments();
          if (!data.age || !data.gender || !data.ntrp) {
            setIsEditing(true);
          }
        }

        setForm({
          name: data.name ?? "",
          age: data.age ?? "",
          gender: data.gender ?? "",
          ntrp: data.ntrp ?? "",
          photo: data.photo ?? "",
        });
      });
  }, []);

const handleSave = async () => {
  const res = await fetch("/api/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: form.name || null,
      age: form.age ? Number(form.age) : null,
      gender: form.gender || null,
      ntrp: form.ntrp ? Number(form.ntrp) : null,
      photo: form.photo || null,
    }),
  });

  if (res.ok) {
    const updatedUser = await res.json();

    setUser(updatedUser);   // 🔥 мгновенно обновляем профиль
    setIsEditing(false);
  } else {
    alert("Ошибка сохранения");
  }
};

  const loadMyTournaments = async () => {
    const res = await fetch("/api/my-registrations");
    const data = await res.json();
    setMyTournaments(data);
  };

  const confirmPayment = async (id: string) => {
    await fetch(`/api/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PENDING" }),
    });

    loadMyTournaments();
  };

  const cancelRegistration = async (id: string) => {
  setCancelId(id);
};

const handleCancelConfirm = async () => {
  if (!cancelId) return;

  await fetch(`/api/registrations/${cancelId}`, {
    method: "DELETE",
  });

  setCancelId(null);
  loadMyTournaments();
};

  const loadTournaments = async () => {
    const res = await fetch("/api/tournaments");
    const data = await res.json();
    setTournaments(data);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    await fetch(`/api/tournaments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    loadTournaments();
  };

  const deleteTournament = async (id: string) => {
    await fetch(`/api/tournaments/${id}`, {
      method: "DELETE",
    });

    loadTournaments();
  };

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Загрузка...
      </div>
    );
  }

  /* ================================================= */
  /* ================= ADMIN PANEL =================== */
  /* ================================================= */

  if (user.role === "ADMIN") {
  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-6 pb-32">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-bold text-red-400">
          👑 Админ-панель
        </h1>

        <button
          onClick={() => router.push("/admin/create-tournament")}
          className="bg-lime-500 text-black px-6 py-2 rounded-xl font-bold"
        >
          + Создать турнир
        </button>
      </div>

      {/* ТУРНИРЫ */}
      <div className="space-y-6">

        {tournaments.length === 0 && (
          <div className="text-gray-400">
            Турниров пока нет
          </div>
        )}

        {tournaments.map((t) => (
          <div
            key={t.id}
            className="bg-[#111a2e] p-6 rounded-2xl border border-red-500/20"
          >
            <div className="flex justify-between items-start">

              <div>
                <h3 className="text-lg font-bold">{t.title}</h3>

                <p className="text-gray-400 text-sm">
                  {new Date(t.date).toLocaleDateString()} • {t.location}
                </p>

                <p className="text-gray-400 text-sm">
                  Формат: {t.format} | {t.genderType}
                </p>

                <p className="mt-2">
                  Статус:{" "}
                  <span className="text-lime-400 font-semibold">
                    {t.status}
                  </span>
                </p>

                {/* 🔥 КНОПКИ УПРАВЛЕНИЯ СТАТУСОМ */}
                <div className="flex gap-3 mt-4 flex-wrap">

                  {t.status === "DRAFT" && (
                    <button
                      onClick={() => updateStatus(t.id, "OPEN")}
                      className="bg-lime-500 text-black px-4 py-2 rounded-lg"
                    >
                      Открыть регистрацию
                    </button>
                  )}

                  {t.status === "OPEN" && (
                    <button
                      onClick={() => updateStatus(t.id, "CLOSED")}
                      className="bg-yellow-500 text-black px-4 py-2 rounded-lg"
                    >
                      Закрыть регистрацию
                    </button>
                  )}

                  {t.status === "CLOSED" && (
                    <button
                      onClick={() => updateStatus(t.id, "IN_PROGRESS")}
                      className="bg-cyan-500 text-black px-4 py-2 rounded-lg"
                    >
                      Начать турнир
                    </button>
                  )}

                  {t.status === "IN_PROGRESS" && (
                    <button
                      onClick={() => updateStatus(t.id, "FINISHED")}
                      className="bg-purple-500 text-white px-4 py-2 rounded-lg"
                    >
                      Завершить
                    </button>
                  )}

                </div>
              </div>

            {/* УДАЛЕНИЕ */}
            <button
              onClick={() => deleteTournament(t.id)}
              className="bg-red-500 hover:bg-red-600 transition text-white px-4 py-2 rounded-lg"
            >
              Удалить
            </button>
          </div>

          {/* 🔥 НИЖНИЙ БЛОК — ОПЛАТА */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              onClick={() => router.push(`/admin/tournament/${t.id}/payments`)}
              className="w-full bg-cyan-500 hover:bg-cyan-600 transition text-black py-3 rounded-xl font-bold"
            >
              💳 Оплата
            </button>
          </div>           
        </div>
      ))}
    </div>

    {/* LOGOUT */}
    <button
      onClick={handleLogout}
      className="mt-12 w-full bg-red-600 hover:bg-red-700 transition py-3 rounded-xl font-bold"
    >
      Выйти из аккаунта
    </button>

  </div>
  );
}

  /* ================================================= */
  /* ================= PLAYER VIEW =================== */
  /* ================================================= */
  if (!isEditing) {
  return (
    <div className="min-h-screen bg-[#0b1220] text-white">

      {/* HEADER */}
      <div className="flex justify-between items-center px-8 py-5 border-b border-lime-500/20">
        <h1 className="text-2xl font-bold text-lime-400">
          Game<span className="text-cyan-400">Set</span>
        </h1>

        <button
          onClick={() => setIsEditing(true)}
          className="border border-lime-400 px-5 py-2 rounded-lg text-lime-400 hover:bg-lime-400 hover:text-black transition"
        >
          Изменить
        </button>
      </div>

      <div className="px-8 py-8">

        {/* PROFILE INFO */}
        <div className="flex items-center gap-8 mb-12">
          <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-lime-400">
            {user.photo ? (
              <img src={user.photo} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-700 flex items-center justify-center text-3xl">
                🎾
              </div>
            )}
          </div>

          <div>
            <h2 className="text-3xl font-bold">{user.name}</h2>
            <p className="text-gray-400 text-lg">{user.city}</p>

            <div className="mt-3 text-gray-300">
              {user.age && <p>Возраст: {user.age}</p>}
              {user.gender && (
                <p>
                  Пол: {user.gender === "MALE" ? "Мужской" : "Женский"}
                </p>
              )}
            </div>

            <p className="text-lime-400 mt-4 text-lg font-semibold">
              NTRP: {user.ntrp}
            </p>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-6 mb-12">
          <div className="bg-[#111a2e] p-6 rounded-2xl w-full">
            <p className="text-gray-400">Победы</p>
            <p className="text-lime-400 text-3xl font-bold">{user.wins}</p>
          </div>

          <div className="bg-[#111a2e] p-6 rounded-2xl w-full">
            <p className="text-gray-400">Поражения</p>
            <p className="text-cyan-400 text-3xl font-bold">{user.losses}</p>
          </div>
        </div>

        {/* REQUISITES */}
<div className="bg-[#111a2e] p-6 md:p-8 rounded-2xl border border-lime-500/20 mb-14 w-full">

  <h2 className="text-xl md:text-2xl font-bold mb-5 text-lime-400">
    💳 Реквизиты для оплаты
  </h2>

  <div className="flex flex-col gap-4">

    {/* Номер карты */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#0d1526] p-4 rounded-xl">
      <p className="text-sm md:text-lg leading-relaxed break-words">
        Номер карты: 4400 1234 5678 9012
      </p>

      <button
        onClick={() => copyToClipboard("4400123456789012", "card")}
        className="bg-lime-500/20 hover:bg-lime-500/30 text-lime-400 text-sm px-4 py-1.5 rounded-lg transition font-medium"
      >
        {copied === "card" ? "✅ Скопировано" : "📋 Копировать"}
      </button>
    </div>

    {/* Телефон */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#0d1526] p-4 rounded-xl">
      <p className="text-sm md:text-lg leading-relaxed break-words">
        Телефон: +7 777 123 45 67
      </p>

      <button
        onClick={() => copyToClipboard("+77771234567", "phone")}
        className="bg-lime-500/20 hover:bg-lime-500/30 text-lime-400 text-sm px-4 py-1.5 rounded-lg transition font-medium"
      >
        {copied === "phone" ? "✅ Скопировано" : "📋 Копировать"}
      </button>
    </div>

  </div>

  <p className="text-xs md:text-sm text-gray-500 mt-6">
    После оплаты нажмите "Подтвердить оплату"
  </p>

</div>

        {/* МОИ ТУРНИРЫ */}
        <div className="w-full">
          <h2 className="text-3xl font-bold mb-10 flex items-center gap-3">
            🏆 <span>Мои турниры</span>
          </h2>

          {myTournaments.length === 0 && (
            <div className="bg-[#111a2e] p-10 rounded-2xl text-center text-gray-400 border border-white/10">
              Вы пока не подали заявку ни на один турнир
            </div>
          )}

          <div className="space-y-8">
            {myTournaments.map((reg: any) => (
              <div
                key={reg.id}
                className="bg-[#111a2e] p-8 rounded-2xl border border-white/10 hover:border-lime-500/40 transition-all"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6">

                  <div>
                    <h3 className="text-2xl font-bold mb-3">
                      {reg.tournament.title}
                    </h3>

                    <p className="text-gray-400">
                      📅 {new Date(reg.tournament.date).toLocaleString()}
                    </p>

                    <p className="text-gray-400 text-sm mt-1">
                      💰 Взнос: {reg.tournament.entryFee} ₸
                    </p>
                  </div>

                  <div className="space-y-3 md:text-right w-full md:w-auto">
                    {reg.paymentStatus === "NOT_PAID" && (
                      <div className="flex flex-col items-end gap-3">
                        <span className="px-4 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                          ❌ Не оплачено
                        </span>

                        <div className="flex gap-3">
                          <button
                            onClick={() => setCancelId(reg.id)}
                            className="bg-gray-700/80 hover:bg-gray-600 transition text-white px-4 py-1.5 rounded-lg text-sm font-medium"
                          >
                            Отказаться
                          </button>

                          <button
                            onClick={() => confirmPayment(reg.id)}
                            className="bg-yellow-500 hover:bg-yellow-600 transition text-black px-5 py-1.5 rounded-lg text-sm font-semibold shadow-lg shadow-yellow-500/20"
                          >
                            Подтвердить оплату
                          </button>
                        </div>
                      </div>
                    )}

                    {reg.paymentStatus === "PENDING" && (
                      <span className="px-4 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                        ⏳ Проверяется
                      </span>
                    )}

                    {reg.paymentStatus === "CONFIRMED" && (
                      <div className="flex flex-col items-end gap-2">
                        <span className="px-4 py-1 rounded-full text-xs font-semibold bg-lime-500/20 text-lime-400 border border-lime-500/30">
                          ✅ Подтверждено
                        </span>
                        <p className="text-lime-400 text-sm font-medium">
                          Турнир:
                          <br />
                          {new Date(reg.tournament.date).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {reg.paymentStatus === "REJECTED" && (
                      <div className="flex flex-col items-end gap-3">
                        <span className="px-4 py-1 rounded-full text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30">
                          ❌ Отклонено
                        </span>

                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                          <button
                            onClick={() => setCancelId(reg.id)}
                            className="bg-gray-700/80 hover:bg-gray-600 transition text-white px-4 py-1.5 rounded-lg text-sm font-medium"
                          >
                            Отказаться
                          </button>

                          <button
                            onClick={() => confirmPayment(reg.id)}
                            className="bg-yellow-500 hover:bg-yellow-600 transition text-black px-5 py-1.5 rounded-lg text-sm font-semibold shadow-lg shadow-yellow-500/20"
                          >
                            Подтвердить заново
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  </div>
              </div>
            ))}
          </div>
        </div>
        <button
  onClick={handleLogout}
  className="mt-20 mb-10 w-full bg-red-600 hover:bg-red-700 py-4 rounded-2xl text-lg font-bold transition"
>
  Выйти
</button>

        {cancelId && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50">
            <div className="bg-[#111a2e] p-8 rounded-2xl w-[400px] border border-lime-500/30 shadow-2xl">
              <h3 className="text-xl font-bold mb-4 text-white">
                Отказ от турнира
              </h3>
              <p className="text-gray-400 mb-6">
                Вы уверены, что хотите отказаться от участия?
              </p>

              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setCancelId(null)}
                  className="px-5 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition"
                >
                  Отмена
                </button>

                <button
                  onClick={handleCancelConfirm}
                  className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition text-white font-semibold shadow-lg shadow-red-500/20"
                >
                  Отказаться
                </button>
              </div>
            </div>
          </div>
        )}

      </div> 
    </div>   
  );
}

if (isEditing) {
  return (
    <div className="min-h-screen bg-[#0b1220] text-white">

      {/* HEADER */}
      <div className="flex justify-between items-center px-8 py-5 border-b border-lime-500/20">
        <h1 className="text-2xl font-bold text-lime-400">
          Редактирование профиля
        </h1>

        <button
          onClick={() => setIsEditing(false)}
          className="border border-gray-400 px-5 py-2 rounded-lg text-gray-400 hover:bg-gray-400 hover:text-black transition"
        >
          Назад
        </button>
      </div>

      <div className="px-8 py-8 max-w-xl">

        {/* АВАТАР */}
        <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-lime-400 mb-6">
          <img
            src={form.photo || user.photo || "/default-avatar.png"}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mb-6">
  <label className="cursor-pointer inline-block bg-[#111a2e] px-4 py-2 rounded-lg border border-white/10 hover:border-lime-400 transition">
    Выбрать фото
    <input
      type="file"
      accept="image/*"
      className="hidden"
      onChange={handleFileChange}
    />
  </label>
</div>

        <input
          type="text"
          placeholder="Ник"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full bg-[#111a2e] p-3 rounded-lg border border-white/10 mb-4"
        />

        <input
          type="number"
          placeholder="Возраст"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="w-full bg-[#111a2e] p-3 rounded-lg border border-white/10 mb-4"
        />

        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
          className="w-full bg-[#111a2e] p-3 rounded-lg border border-white/10 mb-4"
        >
          <option value="">Выберите пол</option>
          <option value="MALE">Мужской</option>
          <option value="FEMALE">Женский</option>
        </select>

        <select
          value={form.ntrp}
          onChange={(e) => setForm({ ...form, ntrp: e.target.value })}
          className="w-full bg-[#111a2e] p-3 rounded-lg border border-white/10 mb-6"
        >
          <option value="">Выберите NTRP</option>
          {NTRP_VALUES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <button
          onClick={handleSave}
          className="w-full bg-lime-500 text-black py-3 rounded-lg font-semibold hover:bg-lime-400 transition"
        >
          Сохранить
        </button>

      </div>
    </div>
  );
}
}
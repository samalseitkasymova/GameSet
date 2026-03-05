"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function PaymentsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [players, setPlayers] = useState<any[]>([]);

  const loadPayments = async () => {
    const res = await fetch(`/api/tournaments/${id}/payments`);
    const data = await res.json();
    setPlayers(data);
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const updateStatus = async (regId: string, status: string) => {
    await fetch(`/api/payments/${regId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    loadPayments();
  };

  const confirmed = players.filter(
    (p) => p.paymentStatus === "CONFIRMED"
  ).length;

  const pending = players.filter(
    (p) => p.paymentStatus === "PENDING"
  ).length;

  const notPaid = players.filter(
    (p) => p.paymentStatus === "NOT_PAID"
  ).length;

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-6">

      <button
        onClick={() => router.back()}
        className="mb-6 text-lime-400"
      >
        ← Назад
      </button>

      <h1 className="text-2xl font-bold mb-6">
        Управление оплатами
      </h1>

      {/* СВОДКА */}
      <div className="bg-[#111a2e] p-6 rounded-2xl mb-8">
        <p>Всего игроков: {players.length}</p>
        <p className="text-lime-400">Оплачено: {confirmed}</p>
        <p className="text-yellow-400">Ожидают: {pending}</p>
        <p className="text-red-400">Не оплатили: {notPaid}</p>
      </div>

      {/* СПИСОК */}
      <div className="space-y-4">
        {players.map((p) => (
          <div
            key={p.id}
            className="bg-[#111a2e] p-4 rounded-xl flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">
                {p.user.name}
              </p>
              <p className="text-gray-400 text-sm">
                {p.user.phone}
              </p>
              <p className="text-sm mt-1">
                Статус: {p.paymentStatus}
              </p>
            </div>

            <div className="flex gap-2">

              {p.paymentStatus === "PENDING" && (
                <>
                  <button
                    onClick={() =>
                      updateStatus(p.id, "CONFIRMED")
                    }
                    className="bg-lime-500 text-black px-3 py-1 rounded"
                  >
                    Подтвердить
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(p.id, "REJECTED")
                    }
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Отклонить
                  </button>
                </>
              )}

              {p.paymentStatus === "CONFIRMED" && (
                <button
                  onClick={() =>
                    updateStatus(p.id, "NOT_PAID")
                  }
                  className="bg-yellow-500 text-black px-3 py-1 rounded"
                >
                  Отменить
                </button>
              )}

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
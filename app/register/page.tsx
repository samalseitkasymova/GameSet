"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
  const router = useRouter(); 

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
  });

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (res.ok) {
      router.push("/login"); 
    } else {
      alert(data.error);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: "url('/tennis-bg.jpg')" }}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 p-8 rounded-lg w-96 shadow-xl"
      >
        <h2 className="text-2xl font-bold mb-4 text-black">
          Регистрация
        </h2>

        <input
          className="w-full mb-3 p-2 border text-black placeholder-gray-500"
          placeholder="Имя"
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          className="w-full mb-3 p-2 border text-black placeholder-gray-500"
          placeholder="Email"
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          type="password"
          className="w-full mb-3 p-2 border text-black placeholder-gray-500"
          placeholder="Пароль"
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />
        <button
          type="submit"
          className="w-full bg-green-700 text-white p-2 rounded mt-2"
        >
          Зарегистрироваться
        </button>

        <p className="text-center mt-4 text-sm text-gray-700">
          Уже есть аккаунт?{" "}
          <a
            href="/login"
            className="text-green-700 font-semibold hover:underline"
          >
            Войти
          </a>
        </p>
      </form>
    </div>
  );
}

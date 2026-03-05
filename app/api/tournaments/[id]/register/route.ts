import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Не авторизован" },
        { status: 401 }
      );
    }
  

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    );

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Пользователь не найден" },
        { status: 404 }
      );
    }

    const { id } = await context.params;

    const tournament = await prisma.tournament.findUnique({
      where: { id },
      include: { registrations: true },
    });

    if (!tournament) {
      return NextResponse.json(
        { error: "Турнир не найден" },
        { status: 404 }
      );
    }

    if (tournament.status !== "OPEN") {
      return NextResponse.json(
        { error: "Регистрация закрыта" },
        { status: 400 }
      );
    }

    if (tournament.registrations.length >= tournament.maxPlayers) {
      return NextResponse.json(
        { error: "Нет свободных мест" },
        { status: 400 }
      );
    }
    // 🔥 ПРОВЕРКА — уже зарегистрирован?
const existingRegistration = await prisma.tournamentRegistration.findFirst({
  where: {
    tournamentId: id,
    userId: user.id,
  },
});

if (existingRegistration) {
  return NextResponse.json(
    { error: "Вы уже подали заявку. Ваша заявка принята." },
    { status: 400 }
  );
}

// 🔥 СОЗДАЁМ регистрацию
await prisma.tournamentRegistration.create({
  data: {
    tournamentId: id,
    userId: user.id,
  },
});

// 🔥 Автозакрытие
if (tournament.registrations.length >= tournament.maxPlayers) {
  await prisma.tournament.update({
    where: { id },
    data: { status: "CLOSED" },
  });
}

return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
}
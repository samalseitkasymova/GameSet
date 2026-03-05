import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function PUT(req: NextRequest) {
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

    // ❌ Админ не может редактировать профиль
    if (user.role === "ADMIN") {
      return NextResponse.json(
        { error: "Администратор не редактирует профиль" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: body.name ?? user.name,
        age: body.age ?? null,
        gender: body.gender ?? null,
        ntrp: body.ntrp ?? null,
        photo: body.photo ?? null,
      },
    });

    return NextResponse.json(updatedUser);

  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);

    return NextResponse.json(
      { error: "Ошибка обновления профиля" },
      { status: 500 }
    );
  }
}

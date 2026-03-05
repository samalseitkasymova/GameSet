import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        city: true,
        age: true,
        gender: true,
        photo: true,
        ntrp: true,
        wins: true,
        losses: true,
        role: true, // 🔥 ВОТ ЭТО ГЛАВНОЕ
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    return NextResponse.json(user);

  } catch {
    return NextResponse.json({ error: "Ошибка" }, { status: 401 });
  }
}

import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

/* ============================= */
/* 🔥 СОЗДАНИЕ ТУРНИРА (ADMIN)  */
/* ============================= */

export async function POST(req: NextRequest) {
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

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Нет доступа" },
        { status: 403 }
      );
    }

    const data = await req.json();

    /* ===== ВАЛИДАЦИЯ ===== */

    if (!data.title || !data.location) {
      return NextResponse.json(
        { error: "Заполните все поля" },
        { status: 400 }
      );
    }

    const parsedDate = new Date(data.date);

    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Неверный формат даты" },
        { status: 400 }
      );
    }

    const allowedFormats = ["SINGLE", "DOUBLE"];
    const allowedGenderTypes = ["MALE", "FEMALE", "MIX"];

    if (!allowedFormats.includes(data.format)) {
      return NextResponse.json(
        { error: "Неверный формат турнира" },
        { status: 400 }
      );
    }

    if (!allowedGenderTypes.includes(data.genderType)) {
      return NextResponse.json(
        { error: "Неверный тип турнира" },
        { status: 400 }
      );
    }

    /* ===== СОЗДАНИЕ ===== */

    const tournament = await prisma.tournament.create({
      data: {
        title: data.title.trim(),
        date: parsedDate,
        location: data.location.trim(),
        format: data.format,
        genderType: data.genderType,
        maxPlayers: Number(data.maxPlayers),
        entryFee: Number(data.entryFee),
        prizePool: Number(data.prizePool),
        status: "DRAFT",
      },
    });

    return NextResponse.json(tournament);

  } catch (error: any) {
    console.error("TOURNAMENT CREATE ERROR:", error);

    return NextResponse.json(
      { error: error.message || "Ошибка создания турнира" },
      { status: 500 }
    );
  }
}

/* ============================= */
/* 🔥 ПОЛУЧЕНИЕ ВСЕХ ТУРНИРОВ   */
/* ============================= */

export async function GET() {
  try {
    const tournaments = await prisma.tournament.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tournaments);

  } catch (error) {
    console.error("GET TOURNAMENTS ERROR:", error);

    return NextResponse.json(
      { error: "Ошибка получения турниров" },
      { status: 500 }
    );
  }
}

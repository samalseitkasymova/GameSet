import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    );

    // ⚡ ВАЖНО — await params
    const { id } = await context.params;

    const registration = await prisma.tournamentRegistration.findUnique({
      where: { id },
    });

    if (!registration || registration.userId !== decoded.userId) {
      return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    }

    const deleted = await prisma.tournamentRegistration.deleteMany({
  where: { id },
});

if (deleted.count === 0) {
  return NextResponse.json(
    { error: "Регистрация не найдена" },
    { status: 404 }
  );
}

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Ошибка удаления" }, { status: 500 });
  }
}
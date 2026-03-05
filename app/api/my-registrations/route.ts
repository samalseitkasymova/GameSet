import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const decoded: any = jwt.verify(
    token,
    process.env.JWT_SECRET as string
  );

  const registrations = await prisma.tournamentRegistration.findMany({
    where: {
      userId: decoded.userId,
    },
    include: {
      tournament: true,
    },
  });

  return NextResponse.json(registrations);
}
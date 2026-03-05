import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const registrations = await prisma.tournamentRegistration.findMany({
    where: {
      tournamentId: id,
    },
    include: {
      user: true,
    },
  });

  return NextResponse.json(registrations);
}
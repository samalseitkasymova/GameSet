import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { status } = await req.json();

  const updated = await prisma.tournamentRegistration.update({
    where: { id },
    data: {
      paymentStatus: status,
      paymentConfirmedAt:
        status === "CONFIRMED" ? new Date() : null,
    },
  });

  return NextResponse.json(updated);
}
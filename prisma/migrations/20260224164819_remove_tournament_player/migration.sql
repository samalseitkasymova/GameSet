/*
  Warnings:

  - You are about to drop the `TournamentPlayer` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[tournamentId,userId]` on the table `TournamentRegistration` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "TournamentPlayer" DROP CONSTRAINT "TournamentPlayer_tournamentId_fkey";

-- DropForeignKey
ALTER TABLE "TournamentPlayer" DROP CONSTRAINT "TournamentPlayer_userId_fkey";

-- DropTable
DROP TABLE "TournamentPlayer";

-- CreateIndex
CREATE UNIQUE INDEX "TournamentRegistration_tournamentId_userId_key" ON "TournamentRegistration"("tournamentId", "userId");

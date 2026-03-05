/*
  Warnings:

  - The values [MIXED] on the enum `Format` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Format_new" AS ENUM ('SINGLE', 'DOUBLE');
ALTER TABLE "Tournament" ALTER COLUMN "format" TYPE "Format_new" USING ("format"::text::"Format_new");
ALTER TYPE "Format" RENAME TO "Format_old";
ALTER TYPE "Format_new" RENAME TO "Format";
DROP TYPE "Format_old";
COMMIT;

-- AlterEnum
ALTER TYPE "GenderType" ADD VALUE 'MIXED';

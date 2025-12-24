/*
  Warnings:

  - Made the column `userId` on table `Remark` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Remark" DROP CONSTRAINT "Remark_userId_fkey";

-- AlterTable
ALTER TABLE "Remark" ALTER COLUMN "userId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Remark" ADD CONSTRAINT "Remark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

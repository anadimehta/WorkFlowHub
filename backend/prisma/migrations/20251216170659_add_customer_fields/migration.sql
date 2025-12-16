/*
  Warnings:

  - Made the column `articleReceived` on table `Task` required. This step will fail if there are existing NULL values in that column.
  - Made the column `customerMobile` on table `Task` required. This step will fail if there are existing NULL values in that column.
  - Made the column `customerName` on table `Task` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Task" ALTER COLUMN "articleReceived" SET NOT NULL,
ALTER COLUMN "customerMobile" SET NOT NULL,
ALTER COLUMN "customerName" SET NOT NULL;

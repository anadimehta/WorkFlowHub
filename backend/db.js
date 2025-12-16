const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();   // ⭐ No extra config allowed in Prisma 7

module.exports = prisma;

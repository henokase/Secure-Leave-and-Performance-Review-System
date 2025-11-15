-- AlterTable
ALTER TABLE "User" ADD COLUMN     "backupCodes" TEXT[];

-- CreateTable
CREATE TABLE "PendingUserRegistration" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "clearance" "Clearance" NOT NULL,
    "totpSecret" TEXT NOT NULL,
    "backupCodes" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "PendingUserRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PendingUserRegistration_username_key" ON "PendingUserRegistration"("username");

-- CreateIndex
CREATE UNIQUE INDEX "PendingUserRegistration_email_key" ON "PendingUserRegistration"("email");

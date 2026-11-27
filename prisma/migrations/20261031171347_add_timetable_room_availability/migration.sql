-- CreateTable
CREATE TABLE "TimetableRoomAvailability" (
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "dayOfWeek" "DayOfWeek" NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "reason" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimetableRoomAvailability_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TimetableRoomAvailability_roomId_dayOfWeek_isActive_idx" ON "TimetableRoomAvailability"("roomId", "dayOfWeek", "isActive");

-- CreateIndex
CREATE INDEX "TimetableRoomAvailability_roomId_isDeleted_idx" ON "TimetableRoomAvailability"("roomId", "isDeleted");

-- AddForeignKey
ALTER TABLE "TimetableRoomAvailability" ADD CONSTRAINT "TimetableRoomAvailability_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "TimetableRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

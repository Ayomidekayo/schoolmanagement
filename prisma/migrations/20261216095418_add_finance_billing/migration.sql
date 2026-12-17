/*
  Warnings:

  - A unique constraint covering the columns `[id,classId]` on the table `Section` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "FeeBillingFrequency" AS ENUM ('ONE_TIME', 'PER_TERM', 'PER_SESSION', 'MONTHLY', 'ANNUAL', 'CUSTOM');

-- CreateEnum
CREATE TYPE "FeeBillingParty" AS ENUM ('STUDENT', 'PARENT');

-- CreateEnum
CREATE TYPE "FeeStructureStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "FeeStructureTargetType" AS ENUM ('LEVEL', 'CLASS', 'SECTION', 'PROGRAM');

-- CreateEnum
CREATE TYPE "StudentFeeOverrideType" AS ENUM ('SET_AMOUNT', 'WAIVE');

-- CreateEnum
CREATE TYPE "StudentFeeOverrideStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'REVOKED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "FeeConcessionType" AS ENUM ('SCHOLARSHIP', 'BURSARY', 'SIBLING_DISCOUNT', 'STAFF_CHILD_DISCOUNT', 'SPONSORSHIP', 'GENERAL_DISCOUNT', 'FEE_WAIVER');

-- CreateEnum
CREATE TYPE "FeeConcessionValueType" AS ENUM ('FIXED_AMOUNT', 'PERCENTAGE', 'FULL_WAIVER');

-- CreateEnum
CREATE TYPE "FeeConcessionStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'REVOKED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "FeeCouponDiscountType" AS ENUM ('FIXED_AMOUNT', 'PERCENTAGE');

-- CreateEnum
CREATE TYPE "FeeCouponStatus" AS ENUM ('DRAFT', 'ACTIVE', 'INACTIVE', 'EXPIRED');

-- CreateEnum
CREATE TYPE "InvoiceAccountType" AS ENUM ('STUDENT', 'PARENT');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'VOID');

-- CreateEnum
CREATE TYPE "InvoiceAdjustmentType" AS ENUM ('DISCOUNT', 'WAIVER', 'CREDIT', 'DEBIT', 'WRITE_OFF');

-- CreateEnum
CREATE TYPE "InvoiceAdjustmentStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'VOID');

-- CreateEnum
CREATE TYPE "FeeCouponRedemptionStatus" AS ENUM ('APPLIED', 'REVERSED');

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- CreateTable
CREATE TABLE "FeeCategory" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeItem" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "defaultAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "currencyCode" TEXT NOT NULL DEFAULT 'NGN',
    "billingFrequency" "FeeBillingFrequency" NOT NULL DEFAULT 'PER_TERM',
    "billingParty" "FeeBillingParty" NOT NULL DEFAULT 'STUDENT',
    "isMandatory" BOOLEAN NOT NULL DEFAULT true,
    "isRefundable" BOOLEAN NOT NULL DEFAULT false,
    "allowDiscount" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeStructure" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "campusId" TEXT,
    "campusSchoolId" TEXT,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT,
    "termAcademicSessionId" TEXT,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "currencyCode" TEXT NOT NULL DEFAULT 'NGN',
    "status" "FeeStructureStatus" NOT NULL DEFAULT 'DRAFT',
    "effectiveFrom" TIMESTAMP(3),
    "effectiveUntil" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdByMembershipId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeStructure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeStructureTarget" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "feeStructureId" TEXT NOT NULL,
    "targetType" "FeeStructureTargetType" NOT NULL,
    "levelId" TEXT,
    "levelSchoolId" TEXT,
    "classId" TEXT,
    "classSchoolId" TEXT,
    "sectionId" TEXT,
    "sectionRelationClassId" TEXT,
    "sectionAcademicClassId" TEXT,
    "sectionAcademicClassSchoolId" TEXT,
    "programId" TEXT,
    "programSchoolId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeeStructureTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeStructureLine" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "feeStructureId" TEXT NOT NULL,
    "feeItemId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL DEFAULT 1,
    "isMandatory" BOOLEAN,
    "dueDateOffsetDays" INTEGER,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeStructureLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentFeeOverride" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "feeItemId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT,
    "termAcademicSessionId" TEXT,
    "overrideType" "StudentFeeOverrideType" NOT NULL,
    "overrideAmount" DECIMAL(18,2),
    "reason" TEXT NOT NULL,
    "status" "StudentFeeOverrideStatus" NOT NULL DEFAULT 'DRAFT',
    "effectiveFrom" TIMESTAMP(3),
    "effectiveUntil" TIMESTAMP(3),
    "createdByMembershipId" TEXT NOT NULL,
    "approvedByMembershipId" TEXT,
    "approvedBySchoolId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentFeeOverride_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeConcession" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT,
    "termAcademicSessionId" TEXT,
    "feeItemId" TEXT,
    "feeItemSchoolId" TEXT,
    "categoryId" TEXT,
    "categorySchoolId" TEXT,
    "concessionType" "FeeConcessionType" NOT NULL,
    "valueType" "FeeConcessionValueType" NOT NULL,
    "value" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "maximumAmount" DECIMAL(18,2),
    "sponsorName" TEXT,
    "reason" TEXT NOT NULL,
    "status" "FeeConcessionStatus" NOT NULL DEFAULT 'DRAFT',
    "effectiveFrom" TIMESTAMP(3),
    "effectiveUntil" TIMESTAMP(3),
    "createdByMembershipId" TEXT NOT NULL,
    "approvedByMembershipId" TEXT,
    "approvedBySchoolId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeConcession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeCoupon" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discountType" "FeeCouponDiscountType" NOT NULL,
    "discountValue" DECIMAL(18,2) NOT NULL,
    "currencyCode" TEXT NOT NULL DEFAULT 'NGN',
    "minimumInvoiceAmount" DECIMAL(18,2),
    "maximumDiscountAmount" DECIMAL(18,2),
    "maximumRedemptions" INTEGER,
    "maximumRedemptionsPerStudent" INTEGER,
    "isStackable" BOOLEAN NOT NULL DEFAULT false,
    "status" "FeeCouponStatus" NOT NULL DEFAULT 'DRAFT',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeCoupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeCouponRedemption" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "couponId" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "discountAmount" DECIMAL(18,2) NOT NULL,
    "status" "FeeCouponRedemptionStatus" NOT NULL DEFAULT 'APPLIED',
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reversedAt" TIMESTAMP(3),
    "reversalReason" TEXT,

    CONSTRAINT "FeeCouponRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "accountType" "InvoiceAccountType" NOT NULL,
    "studentId" TEXT,
    "studentSchoolId" TEXT,
    "parentAccountId" TEXT,
    "parentAccountSchoolId" TEXT,
    "payerParentId" TEXT,
    "payerParentSchoolId" TEXT,
    "campusId" TEXT,
    "campusSchoolId" TEXT,
    "feeStructureId" TEXT,
    "feeStructureSchoolId" TEXT,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT,
    "termAcademicSessionId" TEXT,
    "studentNameSnapshot" TEXT,
    "admissionNoSnapshot" TEXT,
    "parentNameSnapshot" TEXT,
    "levelLabelSnapshot" TEXT,
    "classNameSnapshot" TEXT,
    "sectionNameSnapshot" TEXT,
    "currencyCode" TEXT NOT NULL DEFAULT 'NGN',
    "status" "InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "issueDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "subtotal" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "discountTotal" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "issuedAt" TIMESTAMP(3),
    "voidedAt" TIMESTAMP(3),
    "voidReason" TEXT,
    "createdByMembershipId" TEXT NOT NULL,
    "issuedByMembershipId" TEXT,
    "issuedBySchoolId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceLine" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "feeItemId" TEXT,
    "feeItemSchoolId" TEXT,
    "sourceFeeStructureLineId" TEXT,
    "sourceFeeStructureLineSchoolId" TEXT,
    "feeCodeSnapshot" TEXT,
    "descriptionSnapshot" TEXT NOT NULL,
    "categoryNameSnapshot" TEXT,
    "quantity" DECIMAL(12,3) NOT NULL DEFAULT 1,
    "unitAmount" DECIMAL(18,2) NOT NULL,
    "grossAmount" DECIMAL(18,2) NOT NULL,
    "discountAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "isMandatory" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InvoiceLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceAdjustment" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "type" "InvoiceAdjustmentType" NOT NULL,
    "status" "InvoiceAdjustmentStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "notes" TEXT,
    "createdByMembershipId" TEXT NOT NULL,
    "approvedByMembershipId" TEXT,
    "approvedBySchoolId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvoiceAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FeeCategory_schoolId_isActive_isDeleted_sortOrder_idx" ON "FeeCategory"("schoolId", "isActive", "isDeleted", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "FeeCategory_id_schoolId_key" ON "FeeCategory"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeCategory_schoolId_code_key" ON "FeeCategory"("schoolId", "code");

-- CreateIndex
CREATE INDEX "FeeItem_schoolId_categoryId_isActive_isDeleted_idx" ON "FeeItem"("schoolId", "categoryId", "isActive", "isDeleted");

-- CreateIndex
CREATE INDEX "FeeItem_schoolId_billingParty_billingFrequency_idx" ON "FeeItem"("schoolId", "billingParty", "billingFrequency");

-- CreateIndex
CREATE UNIQUE INDEX "FeeItem_id_schoolId_key" ON "FeeItem"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeItem_schoolId_code_key" ON "FeeItem"("schoolId", "code");

-- CreateIndex
CREATE INDEX "FeeStructure_schoolId_academicSessionId_termId_status_idx" ON "FeeStructure"("schoolId", "academicSessionId", "termId", "status");

-- CreateIndex
CREATE INDEX "FeeStructure_schoolId_campusId_status_idx" ON "FeeStructure"("schoolId", "campusId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "FeeStructure_id_schoolId_key" ON "FeeStructure"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeStructure_schoolId_code_key" ON "FeeStructure"("schoolId", "code");

-- CreateIndex
CREATE INDEX "FeeStructureTarget_schoolId_feeStructureId_targetType_idx" ON "FeeStructureTarget"("schoolId", "feeStructureId", "targetType");

-- CreateIndex
CREATE INDEX "FeeStructureTarget_schoolId_levelId_idx" ON "FeeStructureTarget"("schoolId", "levelId");

-- CreateIndex
CREATE INDEX "FeeStructureTarget_schoolId_classId_idx" ON "FeeStructureTarget"("schoolId", "classId");

-- CreateIndex
CREATE INDEX "FeeStructureTarget_schoolId_sectionId_idx" ON "FeeStructureTarget"("schoolId", "sectionId");

-- CreateIndex
CREATE INDEX "FeeStructureTarget_schoolId_programId_idx" ON "FeeStructureTarget"("schoolId", "programId");

-- CreateIndex
CREATE INDEX "FeeStructureLine_schoolId_feeStructureId_idx" ON "FeeStructureLine"("schoolId", "feeStructureId");

-- CreateIndex
CREATE INDEX "FeeStructureLine_schoolId_feeItemId_idx" ON "FeeStructureLine"("schoolId", "feeItemId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeStructureLine_id_schoolId_key" ON "FeeStructureLine"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeStructureLine_feeStructureId_feeItemId_key" ON "FeeStructureLine"("feeStructureId", "feeItemId");

-- CreateIndex
CREATE INDEX "StudentFeeOverride_schoolId_studentId_academicSessionId_ter_idx" ON "StudentFeeOverride"("schoolId", "studentId", "academicSessionId", "termId", "status");

-- CreateIndex
CREATE INDEX "StudentFeeOverride_schoolId_feeItemId_status_idx" ON "StudentFeeOverride"("schoolId", "feeItemId", "status");

-- CreateIndex
CREATE INDEX "FeeConcession_schoolId_studentId_academicSessionId_termId_s_idx" ON "FeeConcession"("schoolId", "studentId", "academicSessionId", "termId", "status");

-- CreateIndex
CREATE INDEX "FeeConcession_schoolId_feeItemId_status_idx" ON "FeeConcession"("schoolId", "feeItemId", "status");

-- CreateIndex
CREATE INDEX "FeeConcession_schoolId_categoryId_status_idx" ON "FeeConcession"("schoolId", "categoryId", "status");

-- CreateIndex
CREATE INDEX "FeeCoupon_schoolId_status_startsAt_endsAt_idx" ON "FeeCoupon"("schoolId", "status", "startsAt", "endsAt");

-- CreateIndex
CREATE UNIQUE INDEX "FeeCoupon_id_schoolId_key" ON "FeeCoupon"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeCoupon_schoolId_code_key" ON "FeeCoupon"("schoolId", "code");

-- CreateIndex
CREATE INDEX "FeeCouponRedemption_schoolId_couponId_status_idx" ON "FeeCouponRedemption"("schoolId", "couponId", "status");

-- CreateIndex
CREATE INDEX "FeeCouponRedemption_schoolId_invoiceId_idx" ON "FeeCouponRedemption"("schoolId", "invoiceId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeCouponRedemption_couponId_invoiceId_key" ON "FeeCouponRedemption"("couponId", "invoiceId");

-- CreateIndex
CREATE INDEX "Invoice_schoolId_accountType_status_dueDate_idx" ON "Invoice"("schoolId", "accountType", "status", "dueDate");

-- CreateIndex
CREATE INDEX "Invoice_schoolId_studentId_academicSessionId_termId_idx" ON "Invoice"("schoolId", "studentId", "academicSessionId", "termId");

-- CreateIndex
CREATE INDEX "Invoice_schoolId_parentAccountId_academicSessionId_termId_idx" ON "Invoice"("schoolId", "parentAccountId", "academicSessionId", "termId");

-- CreateIndex
CREATE INDEX "Invoice_schoolId_campusId_status_idx" ON "Invoice"("schoolId", "campusId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_id_schoolId_key" ON "Invoice"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_schoolId_invoiceNumber_key" ON "Invoice"("schoolId", "invoiceNumber");

-- CreateIndex
CREATE INDEX "InvoiceLine_schoolId_invoiceId_idx" ON "InvoiceLine"("schoolId", "invoiceId");

-- CreateIndex
CREATE INDEX "InvoiceLine_schoolId_feeItemId_idx" ON "InvoiceLine"("schoolId", "feeItemId");

-- CreateIndex
CREATE INDEX "InvoiceAdjustment_schoolId_invoiceId_status_idx" ON "InvoiceAdjustment"("schoolId", "invoiceId", "status");

-- CreateIndex
CREATE INDEX "InvoiceAdjustment_schoolId_type_createdAt_idx" ON "InvoiceAdjustment"("schoolId", "type", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Section_id_classId_key" ON "Section"("id", "classId");

-- AddForeignKey
ALTER TABLE "FeeCategory" ADD CONSTRAINT "FeeCategory_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeItem" ADD CONSTRAINT "FeeItem_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeItem" ADD CONSTRAINT "FeeItem_categoryId_schoolId_fkey" FOREIGN KEY ("categoryId", "schoolId") REFERENCES "FeeCategory"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_campusId_campusSchoolId_fkey" FOREIGN KEY ("campusId", "campusSchoolId") REFERENCES "Campus"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_termId_termAcademicSessionId_fkey" FOREIGN KEY ("termId", "termAcademicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_createdByMembershipId_schoolId_fkey" FOREIGN KEY ("createdByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_feeStructureId_schoolId_fkey" FOREIGN KEY ("feeStructureId", "schoolId") REFERENCES "FeeStructure"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_levelId_levelSchoolId_fkey" FOREIGN KEY ("levelId", "levelSchoolId") REFERENCES "Level"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_classId_classSchoolId_fkey" FOREIGN KEY ("classId", "classSchoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_sectionAcademicClassId_sectionAcademicC_fkey" FOREIGN KEY ("sectionAcademicClassId", "sectionAcademicClassSchoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_sectionId_sectionRelationClassId_fkey" FOREIGN KEY ("sectionId", "sectionRelationClassId") REFERENCES "Section"("id", "classId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureTarget" ADD CONSTRAINT "FeeStructureTarget_programId_programSchoolId_fkey" FOREIGN KEY ("programId", "programSchoolId") REFERENCES "Program"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureLine" ADD CONSTRAINT "FeeStructureLine_feeStructureId_schoolId_fkey" FOREIGN KEY ("feeStructureId", "schoolId") REFERENCES "FeeStructure"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeStructureLine" ADD CONSTRAINT "FeeStructureLine_feeItemId_schoolId_fkey" FOREIGN KEY ("feeItemId", "schoolId") REFERENCES "FeeItem"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_studentId_schoolId_fkey" FOREIGN KEY ("studentId", "schoolId") REFERENCES "Student"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_feeItemId_schoolId_fkey" FOREIGN KEY ("feeItemId", "schoolId") REFERENCES "FeeItem"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_termId_termAcademicSessionId_fkey" FOREIGN KEY ("termId", "termAcademicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_createdByMembershipId_schoolId_fkey" FOREIGN KEY ("createdByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeeOverride" ADD CONSTRAINT "StudentFeeOverride_approvedByMembershipId_approvedBySchool_fkey" FOREIGN KEY ("approvedByMembershipId", "approvedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_studentId_schoolId_fkey" FOREIGN KEY ("studentId", "schoolId") REFERENCES "Student"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_termId_termAcademicSessionId_fkey" FOREIGN KEY ("termId", "termAcademicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_feeItemId_feeItemSchoolId_fkey" FOREIGN KEY ("feeItemId", "feeItemSchoolId") REFERENCES "FeeItem"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_categoryId_categorySchoolId_fkey" FOREIGN KEY ("categoryId", "categorySchoolId") REFERENCES "FeeCategory"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_createdByMembershipId_schoolId_fkey" FOREIGN KEY ("createdByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConcession" ADD CONSTRAINT "FeeConcession_approvedByMembershipId_approvedBySchoolId_fkey" FOREIGN KEY ("approvedByMembershipId", "approvedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeCoupon" ADD CONSTRAINT "FeeCoupon_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeCouponRedemption" ADD CONSTRAINT "FeeCouponRedemption_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeCouponRedemption" ADD CONSTRAINT "FeeCouponRedemption_couponId_schoolId_fkey" FOREIGN KEY ("couponId", "schoolId") REFERENCES "FeeCoupon"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeCouponRedemption" ADD CONSTRAINT "FeeCouponRedemption_invoiceId_schoolId_fkey" FOREIGN KEY ("invoiceId", "schoolId") REFERENCES "Invoice"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_studentId_studentSchoolId_fkey" FOREIGN KEY ("studentId", "studentSchoolId") REFERENCES "Student"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_parentAccountId_parentAccountSchoolId_fkey" FOREIGN KEY ("parentAccountId", "parentAccountSchoolId") REFERENCES "Parent"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_payerParentId_payerParentSchoolId_fkey" FOREIGN KEY ("payerParentId", "payerParentSchoolId") REFERENCES "Parent"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_campusId_campusSchoolId_fkey" FOREIGN KEY ("campusId", "campusSchoolId") REFERENCES "Campus"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_feeStructureId_feeStructureSchoolId_fkey" FOREIGN KEY ("feeStructureId", "feeStructureSchoolId") REFERENCES "FeeStructure"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_termId_termAcademicSessionId_fkey" FOREIGN KEY ("termId", "termAcademicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_createdByMembershipId_schoolId_fkey" FOREIGN KEY ("createdByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_issuedByMembershipId_issuedBySchoolId_fkey" FOREIGN KEY ("issuedByMembershipId", "issuedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceLine" ADD CONSTRAINT "InvoiceLine_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceLine" ADD CONSTRAINT "InvoiceLine_invoiceId_schoolId_fkey" FOREIGN KEY ("invoiceId", "schoolId") REFERENCES "Invoice"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceLine" ADD CONSTRAINT "InvoiceLine_feeItemId_feeItemSchoolId_fkey" FOREIGN KEY ("feeItemId", "feeItemSchoolId") REFERENCES "FeeItem"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceLine" ADD CONSTRAINT "InvoiceLine_sourceFeeStructureLineId_sourceFeeStructureLin_fkey" FOREIGN KEY ("sourceFeeStructureLineId", "sourceFeeStructureLineSchoolId") REFERENCES "FeeStructureLine"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceAdjustment" ADD CONSTRAINT "InvoiceAdjustment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceAdjustment" ADD CONSTRAINT "InvoiceAdjustment_invoiceId_schoolId_fkey" FOREIGN KEY ("invoiceId", "schoolId") REFERENCES "Invoice"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceAdjustment" ADD CONSTRAINT "InvoiceAdjustment_createdByMembershipId_schoolId_fkey" FOREIGN KEY ("createdByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceAdjustment" ADD CONSTRAINT "InvoiceAdjustment_approvedByMembershipId_approvedBySchoolI_fkey" FOREIGN KEY ("approvedByMembershipId", "approvedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

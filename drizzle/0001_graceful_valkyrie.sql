ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_department_id_departments_id_fk";--> statement-breakpoint
ALTER TABLE "departments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "departments" CASCADE;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "department_id";

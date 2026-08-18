ALTER TABLE "basic_e_service_approval_steps" ADD COLUMN "approver_role" varchar(50);--> statement-breakpoint
ALTER TABLE "basic_e_service_approval_steps" ADD COLUMN "notified_at" timestamp;
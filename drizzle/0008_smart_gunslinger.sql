CREATE TABLE "basic_e_service_approval_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"submission_id" integer NOT NULL,
	"step_order" integer NOT NULL,
	"step_name" jsonb NOT NULL,
	"approver_user_id" text NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"remarks" text,
	"signature_url" text,
	"digital_signature_hash" text,
	"action_taken_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "basic_e_service_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"submission_id" integer NOT NULL,
	"actor_user_id" text NOT NULL,
	"action" varchar(50) NOT NULL,
	"ip_address" varchar(45),
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "basic_e_service_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"tracking_code" varchar(32) NOT NULL,
	"service_id" integer NOT NULL,
	"form_data" jsonb NOT NULL,
	"attachments" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" varchar(30) DEFAULT 'pending' NOT NULL,
	"current_step_order" integer DEFAULT 1 NOT NULL,
	"admin_response" text,
	"applicant_name" varchar(255) NOT NULL,
	"applicant_phone" varchar(50) NOT NULL,
	"applicant_email" varchar(255),
	"submitted_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "basic_e_service_submissions_tracking_code_unique" UNIQUE("tracking_code")
);
--> statement-breakpoint
CREATE TABLE "basic_e_services" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_code" varchar(50) NOT NULL,
	"title" jsonb NOT NULL,
	"category" jsonb NOT NULL,
	"manual_url" varchar(500),
	"manual_detail" jsonb NOT NULL,
	"form_schema" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "basic_e_services_service_code_unique" UNIQUE("service_code")
);
--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "manual_detail" jsonb;--> statement-breakpoint
ALTER TABLE "basic_e_service_approval_steps" ADD CONSTRAINT "basic_e_service_approval_steps_submission_id_basic_e_service_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."basic_e_service_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "basic_e_service_audit_logs" ADD CONSTRAINT "basic_e_service_audit_logs_submission_id_basic_e_service_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."basic_e_service_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "basic_e_service_submissions" ADD CONSTRAINT "basic_e_service_submissions_service_id_basic_e_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."basic_e_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_sub_step_order_idx" ON "basic_e_service_approval_steps" USING btree ("submission_id","step_order");--> statement-breakpoint
CREATE INDEX "basic_e_approval_approver_idx" ON "basic_e_service_approval_steps" USING btree ("approver_user_id");--> statement-breakpoint
CREATE INDEX "basic_e_audit_sub_idx" ON "basic_e_service_audit_logs" USING btree ("submission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_sub_tracking_idx" ON "basic_e_service_submissions" USING btree ("tracking_code");--> statement-breakpoint
CREATE INDEX "basic_e_sub_status_idx" ON "basic_e_service_submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "basic_e_sub_service_idx" ON "basic_e_service_submissions" USING btree ("service_id");--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_services_code_idx" ON "basic_e_services" USING btree ("service_code");--> statement-breakpoint
CREATE INDEX "basic_e_services_active_idx" ON "basic_e_services" USING btree ("is_active");
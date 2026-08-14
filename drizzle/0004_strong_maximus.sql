CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"action" text NOT NULL,
	"details" text,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid,
	"department_id" uuid,
	"document_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" jsonb NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ita_document_versions" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"document_id" text NOT NULL,
	"version_number" integer NOT NULL,
	"file_url" text NOT NULL,
	"file_name" text NOT NULL,
	"file_size" integer NOT NULL,
	"uploaded_by_id" uuid NOT NULL,
	"change_note" text,
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "department_id" uuid;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "status" text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "fiscal_year" integer DEFAULT 2569 NOT NULL;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "description" jsonb;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "department_id" uuid;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "created_by_id" uuid;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "approved_by_id" uuid;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD COLUMN "approved_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_document_id_ita_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."ita_documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_document_versions" ADD CONSTRAINT "ita_document_versions_document_id_ita_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."ita_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_document_versions" ADD CONSTRAINT "ita_document_versions_uploaded_by_id_users_id_fk" FOREIGN KEY ("uploaded_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_user_idx" ON "audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_document_idx" ON "audit_logs" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "departments_code_idx" ON "departments" USING btree ("code");--> statement-breakpoint
CREATE INDEX "ita_document_versions_document_idx" ON "ita_document_versions" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "ita_document_versions_uploaded_by_idx" ON "ita_document_versions" USING btree ("uploaded_by_id");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_approved_by_id_users_id_fk" FOREIGN KEY ("approved_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ita_documents_status_idx" ON "ita_documents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ita_documents_department_idx" ON "ita_documents" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "ita_documents_code_year_idx" ON "ita_documents" USING btree ("ita_code","fiscal_year");
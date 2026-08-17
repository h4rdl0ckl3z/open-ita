CREATE TABLE "approval_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"actor_user_id" text NOT NULL,
	"action" varchar(50) NOT NULL,
	"comment" text,
	"ip_address" varchar(45),
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approval_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_number" varchar(100) NOT NULL,
	"template_id" integer,
	"requester_id" text NOT NULL,
	"title" jsonb NOT NULL,
	"description" jsonb,
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"current_step_order" integer DEFAULT 1 NOT NULL,
	"attachments" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"submitted_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approval_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"step_order" integer NOT NULL,
	"step_name" jsonb NOT NULL,
	"approver_user_id" text NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"remarks" text,
	"signature_url" text,
	"action_taken_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approval_template_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"template_id" integer NOT NULL,
	"step_order" integer NOT NULL,
	"step_name" jsonb NOT NULL,
	"approver_role_id" varchar(50),
	"approver_user_id" text,
	"is_required" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approval_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(50) NOT NULL,
	"name" jsonb NOT NULL,
	"description" jsonb,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sys_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"module" varchar(50) NOT NULL,
	"action" varchar(50) NOT NULL,
	"entity_id" varchar(100),
	"actor_user_id" text NOT NULL,
	"old_values" jsonb,
	"new_values" jsonb,
	"metadata" jsonb,
	"ip_address" varchar(45),
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid NOT NULL,
	"impersonated_by" text,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"username" text,
	"display_username" text,
	"role" text,
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp,
	"department_id" uuid,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "archive_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"fiscal_year" integer NOT NULL,
	"title" jsonb NOT NULL,
	"file_url" text NOT NULL,
	"file_size" text NOT NULL,
	"publish_date" date NOT NULL,
	"score" numeric(5, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corporate_content" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"content" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "e_service_stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"service_id" text NOT NULL,
	"year" integer NOT NULL,
	"month" integer NOT NULL,
	"click_count" integer DEFAULT 0 NOT NULL,
	"manual_count" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "e_services" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"code" text,
	"icon" text,
	"service_url" text NOT NULL,
	"manual_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"title" jsonb NOT NULL,
	"short_desc" jsonb NOT NULL,
	"description" jsonb NOT NULL,
	"category" text NOT NULL,
	"status" text NOT NULL,
	"audience" jsonb NOT NULL,
	"fees" jsonb NOT NULL,
	"processing_time" jsonb NOT NULL,
	"prerequisites" jsonb NOT NULL,
	"steps" jsonb NOT NULL,
	"documents" jsonb NOT NULL,
	"tha_id" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "e_services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" text PRIMARY KEY NOT NULL,
	"ita_id" text,
	"title" jsonb NOT NULL,
	"excerpt" jsonb NOT NULL,
	"body" jsonb NOT NULL,
	"category" jsonb NOT NULL,
	"publish_date" date NOT NULL,
	"file_url" text,
	"file_size" text,
	"media" jsonb,
	"job_meta" jsonb,
	"content" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "procurement_notices" (
	"id" text PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL,
	"ref_no" jsonb NOT NULL,
	"method" jsonb NOT NULL,
	"department" jsonb NOT NULL,
	"budget" jsonb NOT NULL,
	"description" jsonb NOT NULL,
	"publish_date" date NOT NULL,
	"deadline" date,
	"file_url" text NOT NULL,
	"file_size" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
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
CREATE TABLE "ita" (
	"ita_code" varchar(20) PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ita_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"ita_year_id" integer NOT NULL,
	"title" jsonb NOT NULL,
	"document_type" text NOT NULL,
	"document_url" text NOT NULL,
	"file_key" text,
	"file_size" integer,
	"file_type" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ita_year" (
	"id" serial PRIMARY KEY NOT NULL,
	"ita_code" varchar(20) NOT NULL,
	"year" integer NOT NULL,
	"title" jsonb NOT NULL,
	"document_type" text NOT NULL,
	"document_url" text NOT NULL,
	"file_key" text,
	"group" text,
	"status" text,
	"score" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dynamic_pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title" jsonb NOT NULL,
	"meta_description" jsonb,
	"layout_nodes" jsonb NOT NULL,
	"content_blocks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sys_navigation" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"nav_title" jsonb NOT NULL,
	"internal_url" varchar(255),
	"external_url" varchar(500),
	"target" varchar(10) DEFAULT '_self' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title" jsonb NOT NULL,
	"content" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "web_config" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"egp_id" text NOT NULL,
	"org_type" text DEFAULT 'government' NOT NULL,
	"theme" jsonb,
	"site_config" jsonb,
	"theme_version" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theme_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"theme_key" varchar(100) DEFAULT 'default' NOT NULL,
	"config" jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "theme_settings_theme_key_unique" UNIQUE("theme_key")
);
--> statement-breakpoint
CREATE TABLE "web_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"site_name" jsonb NOT NULL,
	"site_description" jsonb,
	"logo_url" varchar(500),
	"favicon_url" varchar(500),
	"contact_email" varchar(255),
	"contact_phone" varchar(50),
	"social_links" jsonb DEFAULT '{}'::jsonb,
	"is_maintenance_mode" boolean DEFAULT false NOT NULL,
	"meta_keywords" jsonb,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "approval_audit_logs" ADD CONSTRAINT "approval_audit_logs_document_id_approval_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."approval_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_documents" ADD CONSTRAINT "approval_documents_template_id_approval_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."approval_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_steps" ADD CONSTRAINT "approval_steps_document_id_approval_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."approval_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_template_steps" ADD CONSTRAINT "approval_template_steps_template_id_approval_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."approval_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "e_service_stats" ADD CONSTRAINT "e_service_stats_service_id_e_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."e_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_ita_year_id_ita_year_id_fk" FOREIGN KEY ("ita_year_id") REFERENCES "public"."ita_year"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_year" ADD CONSTRAINT "ita_year_ita_code_ita_ita_code_fk" FOREIGN KEY ("ita_code") REFERENCES "public"."ita"("ita_code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "approval_audit_doc_id_idx" ON "approval_audit_logs" USING btree ("document_id");--> statement-breakpoint
CREATE UNIQUE INDEX "approval_docs_number_idx" ON "approval_documents" USING btree ("document_number");--> statement-breakpoint
CREATE INDEX "approval_docs_requester_idx" ON "approval_documents" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "approval_docs_status_idx" ON "approval_documents" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "approval_doc_step_order_idx" ON "approval_steps" USING btree ("document_id","step_order");--> statement-breakpoint
CREATE INDEX "approval_steps_approver_idx" ON "approval_steps" USING btree ("approver_user_id");--> statement-breakpoint
CREATE INDEX "approval_tmpl_step_order_idx" ON "approval_template_steps" USING btree ("template_id","step_order");--> statement-breakpoint
CREATE UNIQUE INDEX "approval_templates_code_idx" ON "approval_templates" USING btree ("code");--> statement-breakpoint
CREATE INDEX "approval_templates_active_idx" ON "approval_templates" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "sys_audit_module_action_idx" ON "sys_audit_logs" USING btree ("module","action");--> statement-breakpoint
CREATE INDEX "sys_audit_actor_idx" ON "sys_audit_logs" USING btree ("actor_user_id");--> statement-breakpoint
CREATE INDEX "sys_audit_created_at_idx" ON "sys_audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "accounts_userId_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_userId_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE UNIQUE INDEX "archive_reports_fiscal_year_idx" ON "archive_reports" USING btree ("fiscal_year");--> statement-breakpoint
CREATE UNIQUE INDEX "e_service_stats_service_period_idx" ON "e_service_stats" USING btree ("service_id","year","month");--> statement-breakpoint
CREATE INDEX "e_service_stats_period_idx" ON "e_service_stats" USING btree ("year","month");--> statement-breakpoint
CREATE INDEX "e_services_category_idx" ON "e_services" USING btree ("category");--> statement-breakpoint
CREATE INDEX "posts_publish_date_idx" ON "posts" USING btree ("publish_date");--> statement-breakpoint
CREATE INDEX "procurement_notices_publish_date_idx" ON "procurement_notices" USING btree ("publish_date");--> statement-breakpoint
CREATE UNIQUE INDEX "departments_code_idx" ON "departments" USING btree ("code");--> statement-breakpoint
CREATE INDEX "ita_docs_year_id_idx" ON "ita_documents" USING btree ("ita_year_id");--> statement-breakpoint
CREATE INDEX "ita_docs_sort_order_idx" ON "ita_documents" USING btree ("sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "ita_year_code_year_idx" ON "ita_year" USING btree ("ita_code","year");--> statement-breakpoint
CREATE INDEX "ita_year_year_idx" ON "ita_year" USING btree ("year");--> statement-breakpoint
CREATE UNIQUE INDEX "dynamic_pages_slug_idx" ON "dynamic_pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "dynamic_pages_published_idx" ON "dynamic_pages" USING btree ("is_published");--> statement-breakpoint
CREATE INDEX "sys_nav_parent_id_idx" ON "sys_navigation" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "sys_nav_sort_order_idx" ON "sys_navigation" USING btree ("sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_unique" ON "pages" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "web_config_egp_id_idx" ON "web_config" USING btree ("egp_id");
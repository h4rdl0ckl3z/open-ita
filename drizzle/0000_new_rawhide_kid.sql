CREATE TABLE "approval_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"actor_user_id" text NOT NULL,
	"action" varchar(50) NOT NULL,
	"comment" text,
	"metadata" jsonb,
	"ip_address" varchar(45),
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approval_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_number" varchar(100) NOT NULL,
	"document_category" varchar(50) DEFAULT 'internal_approval' NOT NULL,
	"template_id" integer,
	"requester_id" text NOT NULL,
	"title" jsonb NOT NULL,
	"description" jsonb,
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"current_step_order" integer DEFAULT 1 NOT NULL,
	"saraban_metadata" jsonb,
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
	"digital_signature_hash" text,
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
CREATE TABLE "jwks" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"created_at" timestamp NOT NULL,
	"expires_at" timestamp,
	"alg" text,
	"crv" text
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
	"notification_prefs" jsonb,
	"line_user_id" varchar(64),
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp,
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
CREATE TABLE "chat_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" integer NOT NULL,
	"role" varchar(20) NOT NULL,
	"sender_id" text,
	"content" text NOT NULL,
	"read_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"visitor_id" varchar(100) NOT NULL,
	"visitor_name" varchar(200),
	"visitor_email" varchar(200),
	"status" varchar(20) DEFAULT 'open' NOT NULL,
	"assigned_agent_id" text,
	"page_url" text,
	"metadata" jsonb,
	"closed_at" timestamp,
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
	"manual_detail" jsonb,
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
CREATE TABLE "procurement_items" (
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
CREATE TABLE "basic_e_service_approval_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"submission_id" integer NOT NULL,
	"step_order" integer NOT NULL,
	"step_name" jsonb NOT NULL,
	"approver_user_id" text NOT NULL,
	"approver_role" varchar(50),
	"notified_at" timestamp,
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
	"email_check" jsonb,
	"line_user_id" varchar(64),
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
CREATE TABLE "building_permit_signatures" (
	"id" serial PRIMARY KEY NOT NULL,
	"permit_id" integer NOT NULL,
	"engineer_officer_id" varchar(100) NOT NULL,
	"digital_signature_hash" text NOT NULL,
	"signed_pdf_url" text NOT NULL,
	"signed_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "building_permits" (
	"id" serial PRIMARY KEY NOT NULL,
	"permit_tracking_code" varchar(50) NOT NULL,
	"applicant_id" varchar(100) NOT NULL,
	"blueprint_file_urls" jsonb NOT NULL,
	"current_workflow_step" integer DEFAULT 1 NOT NULL,
	"status" varchar(30) DEFAULT 'SUBMITTED' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "building_permits_permit_tracking_code_unique" UNIQUE("permit_tracking_code")
);
--> statement-breakpoint
CREATE TABLE "certificate_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_id" varchar(100) NOT NULL,
	"action" varchar(100) NOT NULL,
	"target_type" varchar(50) NOT NULL,
	"target_id" varchar(100) NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certificate_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"request_code" varchar(50) NOT NULL,
	"requester_id" varchar(100) NOT NULL,
	"certificate_type" varchar(50) NOT NULL,
	"status" varchar(30) DEFAULT 'PENDING' NOT NULL,
	"issued_pdf_url" text,
	"e_watermark_hash" text,
	"digital_signature_hash" text,
	"issued_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certificate_requests_request_code_unique" UNIQUE("request_code")
);
--> statement-breakpoint
CREATE TABLE "license_applications" (
	"id" serial PRIMARY KEY NOT NULL,
	"application_code" varchar(50) NOT NULL,
	"applicant_id" varchar(100) NOT NULL,
	"business_type" varchar(50) NOT NULL,
	"attached_doc_urls" jsonb NOT NULL,
	"current_workflow_step" integer DEFAULT 1 NOT NULL,
	"status" varchar(30) DEFAULT 'SUBMITTED' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "license_applications_application_code_unique" UNIQUE("application_code")
);
--> statement-breakpoint
CREATE TABLE "license_approvals" (
	"id" serial PRIMARY KEY NOT NULL,
	"application_id" integer NOT NULL,
	"approver_id" varchar(100) NOT NULL,
	"decision" varchar(30) NOT NULL,
	"remark" text,
	"approved_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tax_assessments" (
	"id" serial PRIMARY KEY NOT NULL,
	"tax_payer_national_id" varchar(13) NOT NULL,
	"tax_type" varchar(50) NOT NULL,
	"assessment_year" integer NOT NULL,
	"amount_in_satang" integer NOT NULL,
	"status" varchar(30) DEFAULT 'UNPAID' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tax_payment_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"assessment_id" integer NOT NULL,
	"transaction_ref" varchar(100) NOT NULL,
	"payment_method" varchar(50) NOT NULL,
	"paid_amount_in_satang" integer NOT NULL,
	"paid_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tax_payment_logs_transaction_ref_unique" UNIQUE("transaction_ref")
);
--> statement-breakpoint
CREATE TABLE "generated_pdf_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"report_type" varchar(50) NOT NULL,
	"fiscal_year" integer NOT NULL,
	"pdf_url" text NOT NULL,
	"generated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"file_key" text NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"file_url" text NOT NULL,
	"file_size" integer NOT NULL,
	"file_type" varchar(100) NOT NULL,
	"category" text DEFAULT 'media' NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "media_files_file_key_unique" UNIQUE("file_key")
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"national_id" varchar(13),
	"phone" varchar(20),
	"date_of_birth" varchar(10),
	"gender" varchar(10),
	"address" jsonb,
	"organization" varchar(255),
	"position" varchar(255),
	"eservice_prefs" jsonb DEFAULT '{"defaultLang":"th","favoriteServices":[]}'::jsonb NOT NULL,
	"notification_prefs" jsonb DEFAULT '{"email":true,"line":true,"push":false}'::jsonb NOT NULL,
	"google_image" text,
	"line_image" text,
	"line_display_name" text,
	"profile_completed" boolean DEFAULT false NOT NULL,
	"last_profile_update" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_profiles_user_id_unique" UNIQUE("user_id")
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
	"internal_url" text,
	"external_url" text,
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
	"icon" varchar(100),
	"internal_url" varchar(255),
	"external_url" varchar(500),
	"target" varchar(10) DEFAULT '_self' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "org_chart_nodes" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"name" jsonb NOT NULL,
	"role" jsonb NOT NULL,
	"position_x" double precision DEFAULT 0 NOT NULL,
	"position_y" double precision DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"image_url" text,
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
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "e_service_stats" ADD CONSTRAINT "e_service_stats_service_id_e_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."e_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "basic_e_service_approval_steps" ADD CONSTRAINT "basic_approval_submission_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."basic_e_service_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "basic_e_service_audit_logs" ADD CONSTRAINT "basic_audit_submission_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."basic_e_service_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "basic_e_service_submissions" ADD CONSTRAINT "basic_e_service_submissions_service_id_basic_e_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."basic_e_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "building_permit_signatures" ADD CONSTRAINT "building_permit_signatures_permit_id_building_permits_id_fk" FOREIGN KEY ("permit_id") REFERENCES "public"."building_permits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "license_approvals" ADD CONSTRAINT "license_approvals_application_id_license_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."license_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tax_payment_logs" ADD CONSTRAINT "tax_payment_logs_assessment_id_tax_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."tax_assessments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_ita_year_id_ita_year_id_fk" FOREIGN KEY ("ita_year_id") REFERENCES "public"."ita_year"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_year" ADD CONSTRAINT "ita_year_ita_code_ita_ita_code_fk" FOREIGN KEY ("ita_code") REFERENCES "public"."ita"("ita_code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "approval_audit_doc_id_idx" ON "approval_audit_logs" USING btree ("document_id");--> statement-breakpoint
CREATE UNIQUE INDEX "approval_docs_number_idx" ON "approval_documents" USING btree ("document_number");--> statement-breakpoint
CREATE INDEX "approval_docs_requester_idx" ON "approval_documents" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "approval_docs_status_idx" ON "approval_documents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "approval_docs_category_idx" ON "approval_documents" USING btree ("document_category");--> statement-breakpoint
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
CREATE INDEX "chat_messages_session_idx" ON "chat_messages" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "chat_messages_created_at_idx" ON "chat_messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "chat_sessions_visitor_idx" ON "chat_sessions" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "chat_sessions_status_idx" ON "chat_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "chat_sessions_agent_idx" ON "chat_sessions" USING btree ("assigned_agent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "archive_reports_fiscal_year_idx" ON "archive_reports" USING btree ("fiscal_year");--> statement-breakpoint
CREATE UNIQUE INDEX "e_service_stats_service_period_idx" ON "e_service_stats" USING btree ("service_id","year","month");--> statement-breakpoint
CREATE INDEX "e_service_stats_period_idx" ON "e_service_stats" USING btree ("year","month");--> statement-breakpoint
CREATE INDEX "e_services_category_idx" ON "e_services" USING btree ("category");--> statement-breakpoint
CREATE INDEX "posts_publish_date_idx" ON "posts" USING btree ("publish_date");--> statement-breakpoint
CREATE INDEX "procurement_items_publish_date_idx" ON "procurement_items" USING btree ("publish_date");--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_sub_step_order_idx" ON "basic_e_service_approval_steps" USING btree ("submission_id","step_order");--> statement-breakpoint
CREATE INDEX "basic_e_approval_approver_idx" ON "basic_e_service_approval_steps" USING btree ("approver_user_id");--> statement-breakpoint
CREATE INDEX "basic_e_audit_sub_idx" ON "basic_e_service_audit_logs" USING btree ("submission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_sub_tracking_idx" ON "basic_e_service_submissions" USING btree ("tracking_code");--> statement-breakpoint
CREATE INDEX "basic_e_sub_status_idx" ON "basic_e_service_submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "basic_e_sub_service_idx" ON "basic_e_service_submissions" USING btree ("service_id");--> statement-breakpoint
CREATE UNIQUE INDEX "basic_e_services_code_idx" ON "basic_e_services" USING btree ("service_code");--> statement-breakpoint
CREATE INDEX "basic_e_services_active_idx" ON "basic_e_services" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "building_permits_tracking_idx" ON "building_permits" USING btree ("permit_tracking_code");--> statement-breakpoint
CREATE INDEX "building_permits_applicant_idx" ON "building_permits" USING btree ("applicant_id");--> statement-breakpoint
CREATE INDEX "building_permits_status_idx" ON "building_permits" USING btree ("status");--> statement-breakpoint
CREATE INDEX "building_permits_created_at_idx" ON "building_permits" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "certificate_requests_code_idx" ON "certificate_requests" USING btree ("request_code");--> statement-breakpoint
CREATE INDEX "certificate_requests_requester_idx" ON "certificate_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "certificate_requests_status_idx" ON "certificate_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "certificate_requests_created_at_idx" ON "certificate_requests" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "license_applications_code_idx" ON "license_applications" USING btree ("application_code");--> statement-breakpoint
CREATE INDEX "license_applications_applicant_idx" ON "license_applications" USING btree ("applicant_id");--> statement-breakpoint
CREATE INDEX "license_applications_status_idx" ON "license_applications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "license_applications_created_at_idx" ON "license_applications" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "tax_assessments_status_idx" ON "tax_assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "tax_assessments_year_idx" ON "tax_assessments" USING btree ("assessment_year");--> statement-breakpoint
CREATE INDEX "tax_assessments_payer_idx" ON "tax_assessments" USING btree ("tax_payer_national_id");--> statement-breakpoint
CREATE INDEX "tax_assessments_created_at_idx" ON "tax_assessments" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_profiles_user_id_idx" ON "user_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_profiles_national_id_idx" ON "user_profiles" USING btree ("national_id");--> statement-breakpoint
CREATE INDEX "user_profiles_phone_idx" ON "user_profiles" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "ita_docs_year_id_idx" ON "ita_documents" USING btree ("ita_year_id");--> statement-breakpoint
CREATE INDEX "ita_docs_sort_order_idx" ON "ita_documents" USING btree ("sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "ita_year_code_year_idx" ON "ita_year" USING btree ("ita_code","year");--> statement-breakpoint
CREATE INDEX "ita_year_year_idx" ON "ita_year" USING btree ("year");--> statement-breakpoint
CREATE UNIQUE INDEX "dynamic_pages_slug_idx" ON "dynamic_pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "dynamic_pages_published_idx" ON "dynamic_pages" USING btree ("is_published");--> statement-breakpoint
CREATE INDEX "sys_nav_parent_id_idx" ON "sys_navigation" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "sys_nav_sort_order_idx" ON "sys_navigation" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "org_chart_parent_id_idx" ON "org_chart_nodes" USING btree ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_unique" ON "pages" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "web_config_egp_id_idx" ON "web_config" USING btree ("egp_id");
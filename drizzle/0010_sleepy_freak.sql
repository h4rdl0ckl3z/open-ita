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
ALTER TABLE "approval_audit_logs" ADD CONSTRAINT "approval_audit_logs_document_id_approval_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."approval_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_documents" ADD CONSTRAINT "approval_documents_template_id_approval_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."approval_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_steps" ADD CONSTRAINT "approval_steps_document_id_approval_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."approval_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_template_steps" ADD CONSTRAINT "approval_template_steps_template_id_approval_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."approval_templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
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
CREATE UNIQUE INDEX "dynamic_pages_slug_idx" ON "dynamic_pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "dynamic_pages_published_idx" ON "dynamic_pages" USING btree ("is_published");--> statement-breakpoint
CREATE INDEX "sys_nav_parent_id_idx" ON "sys_navigation" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "sys_nav_sort_order_idx" ON "sys_navigation" USING btree ("sort_order");
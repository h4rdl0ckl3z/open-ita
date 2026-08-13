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
CREATE TABLE "e_services" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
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
CREATE TABLE "ita_documents" (
	"id" text PRIMARY KEY NOT NULL,
	"ita_code" text NOT NULL,
	"title" jsonb NOT NULL,
	"category" text NOT NULL,
	"file_url" text NOT NULL,
	"file_size" text NOT NULL,
	"publish_date" date NOT NULL,
	"download_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ita_documents_ita_code_unique" UNIQUE("ita_code")
);
--> statement-breakpoint
CREATE TABLE "ita_indicators" (
	"code" text PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL,
	"group" text NOT NULL,
	"status" text NOT NULL,
	"score" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news_items" (
	"id" text PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL,
	"excerpt" jsonb NOT NULL,
	"body" jsonb NOT NULL,
	"category" jsonb NOT NULL,
	"publish_date" date NOT NULL,
	"file_url" text,
	"file_size" text,
	"media" jsonb,
	"job_meta" jsonb,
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
CREATE UNIQUE INDEX "archive_reports_fiscal_year_idx" ON "archive_reports" USING btree ("fiscal_year");--> statement-breakpoint
CREATE INDEX "e_services_category_idx" ON "e_services" USING btree ("category");--> statement-breakpoint
CREATE INDEX "ita_documents_category_idx" ON "ita_documents" USING btree ("category");--> statement-breakpoint
CREATE INDEX "ita_indicators_group_idx" ON "ita_indicators" USING btree ("group");--> statement-breakpoint
CREATE INDEX "news_items_publish_date_idx" ON "news_items" USING btree ("publish_date");--> statement-breakpoint
CREATE INDEX "procurement_notices_publish_date_idx" ON "procurement_notices" USING btree ("publish_date");
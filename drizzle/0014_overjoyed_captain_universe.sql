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
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ita_documents" ADD CONSTRAINT "ita_documents_ita_year_id_ita_year_id_fk" FOREIGN KEY ("ita_year_id") REFERENCES "public"."ita_year"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ita_year" ADD CONSTRAINT "ita_year_ita_code_ita_ita_code_fk" FOREIGN KEY ("ita_code") REFERENCES "public"."ita"("ita_code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ita_docs_year_id_idx" ON "ita_documents" USING btree ("ita_year_id");--> statement-breakpoint
CREATE INDEX "ita_docs_sort_order_idx" ON "ita_documents" USING btree ("sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "ita_year_code_year_idx" ON "ita_year" USING btree ("ita_code","year");--> statement-breakpoint
CREATE INDEX "ita_year_year_idx" ON "ita_year" USING btree ("year");
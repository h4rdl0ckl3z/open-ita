CREATE TABLE "pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title" jsonb NOT NULL,
	"content" jsonb NOT NULL,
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
ALTER TABLE "e_services" ADD COLUMN "code" text;--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "icon" text;--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "service_url" text;--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "manual_url" text;--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "e_services" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_unique" ON "pages" USING btree ("slug");
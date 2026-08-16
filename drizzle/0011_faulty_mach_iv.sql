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

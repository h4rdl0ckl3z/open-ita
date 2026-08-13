ALTER TABLE "web_config" DROP CONSTRAINT "web_config_pkey";
--> statement-breakpoint
ALTER TABLE "web_config" ADD COLUMN "id" text DEFAULT 'default' NOT NULL;
--> statement-breakpoint
ALTER TABLE "web_config" DROP COLUMN "organization_id";
--> statement-breakpoint
ALTER TABLE "web_config" ADD CONSTRAINT "web_config_pkey" PRIMARY KEY("id");

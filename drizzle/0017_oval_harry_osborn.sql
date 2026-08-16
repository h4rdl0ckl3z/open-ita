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
ALTER TABLE "e_service_stats" ADD CONSTRAINT "e_service_stats_service_id_e_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."e_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "e_service_stats_service_period_idx" ON "e_service_stats" USING btree ("service_id","year","month");--> statement-breakpoint
CREATE INDEX "e_service_stats_period_idx" ON "e_service_stats" USING btree ("year","month");
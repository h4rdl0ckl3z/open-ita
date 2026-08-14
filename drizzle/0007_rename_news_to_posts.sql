ALTER TABLE "news_items" RENAME TO "posts";--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "ita_id" text;--> statement-breakpoint
ALTER INDEX "news_items_publish_date_idx" RENAME TO "posts_publish_date_idx";

ALTER TABLE "approval_audit_logs" ADD COLUMN "metadata" jsonb;--> statement-breakpoint
ALTER TABLE "approval_documents" ADD COLUMN "document_category" varchar(50) DEFAULT 'internal_approval' NOT NULL;--> statement-breakpoint
ALTER TABLE "approval_documents" ADD COLUMN "saraban_metadata" jsonb;--> statement-breakpoint
ALTER TABLE "approval_steps" ADD COLUMN "digital_signature_hash" text;--> statement-breakpoint
CREATE INDEX "approval_docs_category_idx" ON "approval_documents" USING btree ("document_category");
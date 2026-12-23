ALTER TABLE "products" ADD COLUMN "meesho_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "meesho_status" text DEFAULT 'not_listed' NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_meesho_status_valid" CHECK ("products"."meesho_status" in ('not_listed', 'listed', 'out_of_stock', 'paused'));
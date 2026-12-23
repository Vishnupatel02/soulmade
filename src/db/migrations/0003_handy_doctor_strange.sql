ALTER TABLE "orders" ADD COLUMN "upi_app" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "upi_reference" text;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "tags" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "upi_id" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "upi_payee_name" text;
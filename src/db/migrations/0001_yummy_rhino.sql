CREATE TABLE "product_enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"product_id" uuid,
	"product_name" text NOT NULL,
	"customer_name" text NOT NULL,
	"contact_phone" text NOT NULL,
	"contact_email" text,
	"topic" text DEFAULT 'general' NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"admin_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_enquiries_reference_unique" UNIQUE("reference"),
	CONSTRAINT "product_enquiries_status_valid" CHECK ("product_enquiries"."status" in ('new', 'replied', 'closed'))
);
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "meesho_url" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "meesho_shop_url" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "meesho_section_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "product_enquiries" ADD CONSTRAINT "product_enquiries_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_enquiries_status_idx" ON "product_enquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX "product_enquiries_product_idx" ON "product_enquiries" USING btree ("product_id");
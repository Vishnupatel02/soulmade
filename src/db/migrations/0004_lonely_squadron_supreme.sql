CREATE TABLE "payment_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attempt_reference" text NOT NULL,
	"status" text DEFAULT 'pending_verification' NOT NULL,
	"contact_name" text NOT NULL,
	"contact_phone" text NOT NULL,
	"contact_email" text,
	"shipping_address" jsonb NOT NULL,
	"order_note" text,
	"delivery_method" text DEFAULT 'courier' NOT NULL,
	"upi_app" text DEFAULT 'any' NOT NULL,
	"upi_reference" text,
	"items" jsonb NOT NULL,
	"subtotal_paise" integer NOT NULL,
	"shipping_paise" integer NOT NULL,
	"total_paise" integer NOT NULL,
	"order_id" uuid,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_attempts_attempt_reference_unique" UNIQUE("attempt_reference"),
	CONSTRAINT "payment_attempts_status_valid" CHECK ("payment_attempts"."status" in ('pending_verification', 'confirmed', 'rejected', 'expired'))
);
--> statement-breakpoint
ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_attempts_status_idx" ON "payment_attempts" USING btree ("status");
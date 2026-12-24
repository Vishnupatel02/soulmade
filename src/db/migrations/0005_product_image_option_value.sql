ALTER TABLE "product_images" ADD COLUMN IF NOT EXISTS "option_value_id" uuid;--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'product_images_option_value_id_product_option_values_id_fk'
  ) THEN
    ALTER TABLE "product_images"
      ADD CONSTRAINT "product_images_option_value_id_product_option_values_id_fk"
      FOREIGN KEY ("option_value_id") REFERENCES "public"."product_option_values"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END $$;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_images_option_value_idx" ON "product_images" USING btree ("option_value_id");

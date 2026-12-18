ALTER TABLE "readings" DROP CONSTRAINT IF EXISTS "readings_value_check";
ALTER TABLE "readings" ADD CONSTRAINT "readings_value_check" CHECK (value >= 40 AND value <= 600);

CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'admin' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "skills" ALTER COLUMN "level" SET DEFAULT 100;--> statement-breakpoint
ALTER TABLE "skills" ALTER COLUMN "icon" SET DEFAULT 'FaCode';--> statement-breakpoint
ALTER TABLE "skills" ALTER COLUMN "color" SET DEFAULT '#6366f1';--> statement-breakpoint
ALTER TABLE "certifications" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "date_of_birth" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "date_of_joining" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "from_date" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "to_date" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "experience" ADD COLUMN "from_date" text;--> statement-breakpoint
ALTER TABLE "experience" ADD COLUMN "to_date" text;--> statement-breakpoint
ALTER TABLE "experience" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "image" text;
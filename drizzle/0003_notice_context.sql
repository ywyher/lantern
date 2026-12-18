ALTER TABLE "notices" ADD COLUMN "actor" text;--> statement-breakpoint
ALTER TABLE "notices" ADD COLUMN "target" text;--> statement-breakpoint
ALTER TABLE "notices" ADD COLUMN "room" text;--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_actor_user_id_fk" FOREIGN KEY ("actor") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
CREATE TYPE "public"."profile_field" AS ENUM('image', 'banner');--> statement-breakpoint
CREATE TABLE "profile_media" (
	"uid" text NOT NULL,
	"field" "profile_field" NOT NULL,
	"source" text PRIMARY KEY NOT NULL,
	CONSTRAINT "profile_media_uid_field_unique" UNIQUE("uid","field")
);
--> statement-breakpoint
ALTER TABLE "profile_media" ADD CONSTRAINT "profile_media_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
create trigger profile_media_cleanup after delete on profile_media
 for each row execute function enqueue_image();
--> statement-breakpoint
create or replace function pending_cleanup() returns trigger language plpgsql as $$
begin
 if not exists(select from post_images where source=old.key)
 and not exists(select from comment_attachments where source=old.key)
 and not exists(select from profile_media where source=old.key)
 then insert into garbage values(old.key) on conflict do nothing; end if;
 return old;
end $$;

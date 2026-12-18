CREATE TYPE "public"."attachment_type" AS ENUM('image', 'gif');--> statement-breakpoint
CREATE TYPE "public"."support" AS ENUM('❤️', '🤗');--> statement-breakpoint
CREATE TABLE "comment_attachments" (
	"comment_id" text PRIMARY KEY NOT NULL,
	"type" "attachment_type" NOT NULL,
	"source" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"alt_text" text
);
--> statement-breakpoint
CREATE TABLE "blocks" (
	"uid" text NOT NULL,
	"other" text NOT NULL,
	CONSTRAINT "blocks_uid_other_unique" UNIQUE("uid","other")
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"post" text,
	"win" text,
	"parent" text
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"sender" text NOT NULL,
	"recipient" text NOT NULL,
	"accepted" boolean DEFAULT false NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	CONSTRAINT "conversations_sender_recipient_unique" UNIQUE("sender","recipient")
);
--> statement-breakpoint
CREATE TABLE "space_follows" (
	"uid" text NOT NULL,
	"space" text NOT NULL,
	CONSTRAINT "space_follows_uid_space_unique" UNIQUE("uid","space")
);
--> statement-breakpoint
CREATE TABLE "friendships" (
	"room" text PRIMARY KEY NOT NULL,
	"sender" text NOT NULL,
	"accepted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "garbage" (
	"key" text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE "interests" (
	"uid" text NOT NULL,
	"tag" text NOT NULL,
	CONSTRAINT "interests_uid_tag_unique" UNIQUE("uid","tag")
);
--> statement-breakpoint
CREATE TABLE "letters" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"shared" boolean DEFAULT false NOT NULL,
	"anon" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"room" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notices" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"kind" text NOT NULL,
	"seen" boolean DEFAULT false NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "participants" (
	"room" text NOT NULL,
	"uid" text NOT NULL,
	"muted" boolean DEFAULT false NOT NULL,
	CONSTRAINT "participants_uid_room_unique" UNIQUE("uid","room")
);
--> statement-breakpoint
CREATE TABLE "post_images" (
	"post_id" text PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"alt_text" text
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"space" text
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"uid" text PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reactions" (
	"uid" text NOT NULL,
	"target" text NOT NULL,
	"kind" "support" NOT NULL,
	CONSTRAINT "reactions_target_uid_unique" UNIQUE("target","uid")
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"target" text NOT NULL,
	"author" text NOT NULL,
	"action" text,
	"reviewer" text
);
--> statement-breakpoint
CREATE TABLE "space_messages" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"space" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "spaces" (
	"slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "uploads" (
	"key" text PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wins" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid()::text NOT NULL,
	"uid" text NOT NULL,
	"body" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"shared" boolean DEFAULT false NOT NULL,
	"day" date,
	"note" text
);
--> statement-breakpoint
ALTER TABLE "comment_attachments" ADD CONSTRAINT "comment_attachments_comment_id_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_other_user_id_fk" FOREIGN KEY ("other") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_post_posts_id_fk" FOREIGN KEY ("post") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_win_wins_id_fk" FOREIGN KEY ("win") REFERENCES "public"."wins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_comments_id_fk" FOREIGN KEY ("parent") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_sender_user_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_recipient_user_id_fk" FOREIGN KEY ("recipient") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "space_follows" ADD CONSTRAINT "space_follows_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "space_follows" ADD CONSTRAINT "space_follows_space_spaces_slug_fk" FOREIGN KEY ("space") REFERENCES "public"."spaces"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_room_conversations_id_fk" FOREIGN KEY ("room") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_sender_user_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interests" ADD CONSTRAINT "interests_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letters" ADD CONSTRAINT "letters_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_room_conversations_id_fk" FOREIGN KEY ("room") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_room_conversations_id_fk" FOREIGN KEY ("room") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_images" ADD CONSTRAINT "post_images_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_space_spaces_slug_fk" FOREIGN KEY ("space") REFERENCES "public"."spaces"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_author_user_id_fk" FOREIGN KEY ("author") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reviewer_user_id_fk" FOREIGN KEY ("reviewer") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "space_messages" ADD CONSTRAINT "space_messages_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "space_messages" ADD CONSTRAINT "space_messages_space_spaces_slug_fk" FOREIGN KEY ("space") REFERENCES "public"."spaces"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uploads" ADD CONSTRAINT "uploads_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wins" ADD CONSTRAINT "wins_uid_user_id_fk" FOREIGN KEY ("uid") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comments_post_parent_index" ON "comments" USING btree ("post","parent");--> statement-breakpoint
CREATE INDEX "comments_win_index" ON "comments" USING btree ("win");--> statement-breakpoint
CREATE INDEX "messages_room_created_index" ON "messages" USING btree ("room","created");--> statement-breakpoint
CREATE INDEX "notices_uid_created_index" ON "notices" USING btree ("uid","created");--> statement-breakpoint
CREATE INDEX "posts_space_created_index" ON "posts" USING btree ("space","created");--> statement-breakpoint
CREATE INDEX "space_messages_space_created_index" ON "space_messages" USING btree ("space","created");
--> statement-breakpoint
alter table comments add constraint one_root check (num_nonnulls(post,win)=1);
create unique index one_pair on conversations(least(sender,recipient),greatest(sender,recipient));
create function cleanup_content() returns trigger language plpgsql as $$
begin
 delete from reactions where target=old.id;
 return old;
end $$;
create trigger post_cleanup after delete on posts for each row execute function cleanup_content();
create trigger win_cleanup after delete on wins for each row execute function cleanup_content();
create trigger letter_cleanup after delete on letters for each row execute function cleanup_content();
create trigger comment_cleanup after delete on comments for each row execute function cleanup_content();
create function enqueue_image() returns trigger language plpgsql as $$
begin
 if old.source not like 'https://%' then insert into garbage values(old.source) on conflict do nothing; end if;
 return old;
end $$;
create trigger post_image_cleanup after delete on post_images for each row execute function enqueue_image();
create trigger attachment_cleanup after delete on comment_attachments for each row execute function enqueue_image();
create function pending_cleanup() returns trigger language plpgsql as $$
begin
 if not exists(select from post_images where source=old.key) and not exists(select from comment_attachments where source=old.key)
 then insert into garbage values(old.key) on conflict do nothing; end if;
 return old;
end $$;
create trigger upload_cleanup after delete on uploads for each row execute function pending_cleanup();
--> statement-breakpoint
create function allowed(v text, author text) returns boolean stable language sql as $$
 select exists(select from "user" where id=author and not banned)
 and not exists(select from blocks where (uid=v and other=author) or (uid=author and other=v))
$$;
create function visible_content(v text) returns table(id text,uid text,kind text,body text,created timestamptz,space text,root text,parent text,shared boolean,anon boolean,day date,note text) stable language sql as $$
 with roots as (
 select id,uid,'post'::text kind,body,created,space,null::text root,null::text parent,true shared,false anon,null::date as day,null::text note from posts where allowed(v,uid)
 union all select id,uid,'win',body,created,null,null,null,shared,false,day,note from wins where (shared or uid=v) and allowed(v,uid)
 )
 select * from roots
 union all select id,uid,'letter',body,created,null,null,null,shared,anon,null,null from letters where (shared or uid=v) and allowed(v,uid)
 union all select c.id,c.uid,'comment',c.body,c.created,null,r.id,c.parent,true,false,null,null from comments c join roots r on r.id=coalesce(c.post,c.win) where allowed(v,c.uid) and (c.parent is null or exists(select from comments p where p.id=c.parent and allowed(v,p.uid)))
 union all select id,uid,'chat',body,created,space,null,null,true,false,null,null from space_messages where allowed(v,uid)
 union all select m.id,m.uid,'dm',body,m.created,m.room,null,null,true,false,null,null from messages m join conversations c on c.id=m.room where v in (c.sender,c.recipient) and accepted and not closed and allowed(v,c.sender) and allowed(v,c.recipient)
$$;

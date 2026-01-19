-- Migration: Change users.id from serial (integer) to text
-- This also updates all foreign key references

-- Step 1: Drop all foreign key constraints that reference users.id
ALTER TABLE "sessions" DROP CONSTRAINT IF EXISTS "sessions_user_id_users_id_fk";
ALTER TABLE "accounts" DROP CONSTRAINT IF EXISTS "accounts_user_id_users_id_fk";
ALTER TABLE "team_members" DROP CONSTRAINT IF EXISTS "team_members_user_id_users_id_fk";
ALTER TABLE "activity_logs" DROP CONSTRAINT IF EXISTS "activity_logs_user_id_users_id_fk";
ALTER TABLE "invitations" DROP CONSTRAINT IF EXISTS "invitations_invited_by_users_id_fk";

-- Step 2: Convert users.id from serial to text
-- First, drop the default (nextval from serial)
ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT;

-- Convert existing integer IDs to text
ALTER TABLE "users" ALTER COLUMN "id" TYPE text USING id::text;

-- Step 3: Convert all userId columns from integer to text
ALTER TABLE "sessions" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "accounts" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "team_members" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "activity_logs" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "invitations" ALTER COLUMN "invited_by" TYPE text USING invited_by::text;
ALTER TABLE "proyectos" ALTER COLUMN "id_usuario_proyecto" TYPE text USING id_usuario_proyecto::text;
ALTER TABLE "conversations" ALTER COLUMN "user_creator_id" TYPE text USING user_creator_id::text;
ALTER TABLE "conversations" ALTER COLUMN "user_one_id" TYPE text USING user_one_id::text;
ALTER TABLE "conversations" ALTER COLUMN "user_two_id" TYPE text USING user_two_id::text;
ALTER TABLE "messages" ALTER COLUMN "sender_id" TYPE text USING sender_id::text;
ALTER TABLE "feedbacks" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "assets" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_connections" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_widget_configs" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_embeddable_scripts" ALTER COLUMN "user_id" TYPE text USING user_id::text;

-- Step 4: Recreate foreign key constraints
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "team_members" ADD CONSTRAINT "team_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- Drop the sequence that was created by serial (no longer needed)
DROP SEQUENCE IF EXISTS "users_id_seq";

CREATE TYPE "public"."connection_status" AS ENUM('active', 'inactive', 'error', 'user_deleted');--> statement-breakpoint
CREATE TYPE "public"."display_type" AS ENUM('table', 'chart', 'list', 'card', 'form');--> statement-breakpoint
CREATE TYPE "public"."feedback_status" AS ENUM('pending', 'reviewed', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."platform" AS ENUM('airtable', 'notion', 'sheets');--> statement-breakpoint
CREATE TYPE "public"."request_type" AS ENUM('data', 'script', 'view');--> statement-breakpoint
CREATE TYPE "public"."script_type" AS ENUM('table', 'chart', 'list', 'card', 'form');--> statement-breakpoint
CREATE TYPE "public"."widget_status" AS ENUM('active', 'inactive', 'user_deleted');--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_creator_id" integer NOT NULL,
	"user_one_id" integer NOT NULL,
	"user_two_id" integer NOT NULL,
	"last_message" text,
	"status" varchar(50) DEFAULT 'active',
	"external_id" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "droaw_connections" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"platform" "platform" NOT NULL,
	"api_credentials" json NOT NULL,
	"connection_config" json,
	"status" "connection_status" DEFAULT 'active',
	"last_tested_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "droaw_embed_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"script_id" integer NOT NULL,
	"domain" varchar(255),
	"ip_address" varchar(45) NOT NULL,
	"user_agent" text,
	"request_type" "request_type" NOT NULL,
	"response_status" integer NOT NULL,
	"response_time_ms" integer,
	"request_data" json,
	"error_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "droaw_embeddable_scripts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"widget_config_id" integer NOT NULL,
	"public_token" varchar(32) NOT NULL,
	"secret_hash" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"script_type" "script_type" DEFAULT 'table',
	"allowed_domains" json NOT NULL,
	"rate_limit_per_hour" integer DEFAULT 1000,
	"styling_config" json,
	"is_active" boolean DEFAULT true,
	"last_used_at" timestamp,
	"total_requests" bigint DEFAULT 0,
	"status" "widget_status" DEFAULT 'active',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "droaw_embeddable_scripts_public_token_unique" UNIQUE("public_token")
);
--> statement-breakpoint
CREATE TABLE "droaw_widget_configs" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"connection_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"resource_id" varchar(255) NOT NULL,
	"table_id" varchar(255) NOT NULL,
	"selected_fields" json NOT NULL,
	"display_type" "display_type" DEFAULT 'table',
	"styling_config" json,
	"filter_config" json,
	"field_configuration" json,
	"status" "widget_status" DEFAULT 'active',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedbacks" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"email" varchar(255),
	"message" text NOT NULL,
	"comments" text,
	"ip_address" varchar(45),
	"user_agent" text,
	"status" "feedback_status" DEFAULT 'pending',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" integer NOT NULL,
	"sender_id" integer NOT NULL,
	"content" text NOT NULL,
	"read_at" timestamp,
	"external_id" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proyectos" (
	"id_proyecto" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"id_usuario_proyecto" integer NOT NULL,
	"descripcion" text,
	"url" varchar(255),
	"estado_proyecto" varchar(50) DEFAULT 'idea',
	"perfiles_buscados" json,
	"funciones_buscadas" json,
	"dedicacion_requerida" varchar(255),
	"imagen" text,
	"estado" varchar(50) DEFAULT 'activo',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "proyectos_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"source" varchar(255),
	"group_id" varchar(255) NOT NULL,
	"data" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "subscriptions_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'user';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email_verified_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "external_id" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "external_auth" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "credits" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "location" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "dedication_time" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "url" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "app_status" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "engagement_channel" text;
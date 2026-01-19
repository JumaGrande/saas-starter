CREATE TABLE "payments" (
	"id_payment" serial PRIMARY KEY NOT NULL,
	"checkout_session_id" varchar(255) NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"last_used" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

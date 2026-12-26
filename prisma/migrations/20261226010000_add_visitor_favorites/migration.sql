CREATE TABLE "visitor_sessions" (
    "id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "visitor_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "favorites" (
    "session_id" UUID NOT NULL,
    "property_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "favorites_pkey" PRIMARY KEY ("session_id", "property_id")
);

CREATE INDEX "visitor_sessions_expires_at_idx" ON "visitor_sessions"("expires_at");
CREATE INDEX "favorites_property_id_idx" ON "favorites"("property_id");

ALTER TABLE "favorites"
ADD CONSTRAINT "favorites_session_id_fkey"
FOREIGN KEY ("session_id") REFERENCES "visitor_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "favorites"
ADD CONSTRAINT "favorites_property_id_fkey"
FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

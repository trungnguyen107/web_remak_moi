CREATE TABLE "projects" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "excerpt" TEXT,
    "content" TEXT,
    "featured_image" VARCHAR(500),
    "images" TEXT,
    "client_name" VARCHAR(255),
    "location" VARCHAR(255),
    "category" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'published',
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "completed_at" DATE,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");
CREATE INDEX "idx_projects_slug" ON "projects"("slug");
CREATE INDEX "idx_projects_status" ON "projects"("status");
CREATE INDEX "idx_projects_category" ON "projects"("category");

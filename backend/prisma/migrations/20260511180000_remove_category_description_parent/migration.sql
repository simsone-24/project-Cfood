-- Drop self-referencing category hierarchy and description fields
ALTER TABLE `categories` DROP FOREIGN KEY `categories_parentId_fkey`;

ALTER TABLE `categories`
  DROP COLUMN `description`,
  DROP COLUMN `parentId`;

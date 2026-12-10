ALTER TABLE `ahp_respondents`
  ADD COLUMN `source` ENUM('admin', 'public') NOT NULL DEFAULT 'admin' AFTER `role`;

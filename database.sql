CREATE DATABASE IF NOT EXISTS `library` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `library`;

CREATE TABLE IF NOT EXISTS `books` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `author` VARCHAR(100) NOT NULL,
  `taken_by` VARCHAR(100) NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `books` (`title`, `author`, `taken_by`) VALUES
('Старик и море', 'Эрнест Хемингуэй', 'Алина'),
('Китай', 'Эдвард Резерфорд', 'Иван'),
('Париж', 'Эдвард Резерфорд', NULL);

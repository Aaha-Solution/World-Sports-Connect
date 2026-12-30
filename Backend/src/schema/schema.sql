CREATE DATABASE IF NOT EXISTS `fifaSelection`;
USE `fifaSelection`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `fullName` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'clubmanager') NOT NULL DEFAULT 'admin',
  `clubOrOrganization` VARCHAR(150) NULL,
  `country` VARCHAR(100) NULL,
  `surnameFirstNameDobKey` VARCHAR(255) NULL,
  `surname` VARCHAR(100) NULL,
  `firstName` VARCHAR(100) NULL,
  `dateOfBirth` DATE NULL,
  `countryOfBirth` VARCHAR(100) NULL,
  `sex` VARCHAR(20) NULL,
  `isActive` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Default Admin account (email: admin@gmail.com, password: admin)
INSERT IGNORE INTO `users` (
  `id`,
  `fullName`,
  `email`,
  `password`,
  `role`,
  `surnameFirstNameDobKey`,
  `surname`,
  `firstName`,
  `dateOfBirth`,
  `countryOfBirth`,
  `sex`,
  `isActive`
)
VALUES (
  UUID(),
  'Admin',
  'admin@gmail.com',
  '$2b$10$OW89KovquLPNlHRJs6v.LOLJsGZrw8XMPfkQTgf49yccQagis0Udu',
  'admin',
  'BORA Yesilkaynak 02/07/1968',
  'BORA',
  'Yesilkaynak',
  '1968-07-02',
  'Venezuela',
  'M',
  1
);

-- Default Club Manager account (email: clubmanger@gmail.com, password: clummanger)
INSERT IGNORE INTO `users` (
  `id`,
  `fullName`,
  `email`,
  `password`,
  `role`,
  `isActive`
)
VALUES (
  UUID(),
  'Club Manager',
  'clubmanger@gmail.com',
  '$2b$10$1yI0GwfP/fp6iv.awFMmlOqyBMnV/ixIlyAAs6z4jWdokc22Q4QGm',
  'clubmanager',
  1
);

CREATE TABLE IF NOT EXISTS `players` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `surnameFirstNameDobKey` VARCHAR(255) NOT NULL,
  `surname` VARCHAR(100) NOT NULL,
  `firstName` VARCHAR(100) NOT NULL,
  `dateOfBirth` DATE NULL,
  `countryOfBirth` VARCHAR(100) NULL,
  `cityOfBirth` VARCHAR(100) NULL,
  `sex` VARCHAR(20) NULL,
  `emailAddress` VARCHAR(180) NULL,
  `telephone` VARCHAR(50) NULL,
  `postalAddress` VARCHAR(255) NULL,
  `creationUpdateDate` DATE NULL,
  `campaignCountry` VARCHAR(100) NULL,
  `campaignDate` DATE NULL,
  `idNo` VARCHAR(40) NOT NULL UNIQUE,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `player_campaign_histories` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `playerId` CHAR(36) NOT NULL,
  `idNo` VARCHAR(40) NOT NULL,
  `campaignCountry` VARCHAR(100) NULL,
  `campaignDate` DATE NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_campaign_history_player` FOREIGN KEY (`playerId`) REFERENCES `players` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `medical_campaigns` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `playerId` CHAR(36) NOT NULL,
  `idNo` VARCHAR(40) NOT NULL,
  `surnameFirstNameDobKey` VARCHAR(255) NOT NULL,
  `dateOfBirth` DATE NULL,
  `countryOfBirth` VARCHAR(100) NULL,
  `cityOfBirth` VARCHAR(100) NULL,
  `sex` VARCHAR(20) NULL,
  `height` DECIMAL(5, 2) NULL,
  `campaignCountry` VARCHAR(100) NULL,
  `campaignDate` DATE NULL,
  `weight` VARCHAR(50) NULL,
  `bodyMassIndex` VARCHAR(50) NULL,
  `fatMass` VARCHAR(50) NULL,
  `muscleMass` VARCHAR(50) NULL,
  `leanMass` VARCHAR(50) NULL,
  `boneMineralContent` VARCHAR(50) NULL,
  `oxygenStructuring` VARCHAR(50) NULL,
  `bloodPressureIndex` VARCHAR(50) NULL,
  `arterialElasticity` VARCHAR(50) NULL,
  `arterialStiffness` VARCHAR(50) NULL,
  `heartRate` VARCHAR(50) NULL,
  `heartRateVariability` VARCHAR(50) NULL,
  `respiratoryRate` VARCHAR(50) NULL,
  `fatFreeHydration` VARCHAR(50) NULL,
  `totalWater` VARCHAR(50) NULL,
  `intracellularWater` VARCHAR(50) NULL,
  `extracellularWater` VARCHAR(50) NULL,
  `basalMetabolism` VARCHAR(50) NULL,
  `activityLevel` VARCHAR(50) NULL,
  `energyRequirements` VARCHAR(50) NULL,
  `activeCellMass` VARCHAR(50) NULL,
  `proteinMass` VARCHAR(50) NULL,
  `skinfoldFatThickness` VARCHAR(50) NULL,
  `bloodPressure` VARCHAR(50) NULL,
  `systolicPressure` VARCHAR(50) NULL,
  `diastolicPressure` VARCHAR(50) NULL,
  `meanArterialPressure` VARCHAR(50) NULL,
  `pulseRate` VARCHAR(50) NULL,
  `averageHeartRate` VARCHAR(50) NULL,
  `bodyTemperature` VARCHAR(50) NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_medical_player` FOREIGN KEY (`playerId`) REFERENCES `players` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `sports_campaigns` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `playerId` CHAR(36) NOT NULL,
  `idNo` VARCHAR(40) NOT NULL,
  `surnameFirstNameDobKey` VARCHAR(255) NOT NULL,
  `dateOfBirth` DATE NULL,
  `countryOfBirth` VARCHAR(100) NULL,
  `cityOfBirth` VARCHAR(100) NULL,
  `sex` VARCHAR(20) NULL,
  `height` DECIMAL(5, 2) NULL,
  `campaignCountry` VARCHAR(100) NULL,
  `campaignDate` DATE NULL,
  `position` VARCHAR(80) NULL,
  `preferredFoot` VARCHAR(50) NULL,
  `explosiveness` VARCHAR(50) NULL,
  `shootingAccuracy` VARCHAR(50) NULL,
  `headingAccuracy` VARCHAR(50) NULL,
  `ballControl` VARCHAR(50) NULL,
  `teamSpirit` VARCHAR(50) NULL,
  `penalty` VARCHAR(50) NULL,
  `ballRecovery` VARCHAR(50) NULL,
  `corner` VARCHAR(80) NULL,
  `juggling` VARCHAR(50) NULL,
  `shotPower` VARCHAR(50) NULL,
  `sprint60m` VARCHAR(50) NULL,
  `sprint100m` VARCHAR(50) NULL,
  `distanceCovered` VARCHAR(50) NULL,
  `standingStartSpeed` VARCHAR(50) NULL,
  `flyingStartSpeed` VARCHAR(50) NULL,
  `endurance` VARCHAR(50) NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_sports_player` FOREIGN KEY (`playerId`) REFERENCES `players` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `player_media` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `playerId` CHAR(36) NOT NULL,
  `idNo` VARCHAR(40) NOT NULL,
  `surnameFirstNameDobKey` VARCHAR(255) NOT NULL,
  `campaignCountry` VARCHAR(100) NULL,
  `campaignDate` DATE NULL,
  `mediaType` ENUM('image', 'video') NOT NULL,
  `title` VARCHAR(180) NULL,
  `fileName` VARCHAR(255) NOT NULL,
  `mimeType` VARCHAR(100) NOT NULL,
  `fileSize` INT NOT NULL,
  `fileUrl` VARCHAR(500) NOT NULL,
  `fileData` LONGBLOB NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_media_player` FOREIGN KEY (`playerId`) REFERENCES `players` (`id`) ON DELETE CASCADE
);

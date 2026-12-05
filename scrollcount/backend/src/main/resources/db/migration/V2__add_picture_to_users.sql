-- V2: Add picture column to users table
ALTER TABLE users ADD COLUMN picture VARCHAR(500) NULL AFTER email;

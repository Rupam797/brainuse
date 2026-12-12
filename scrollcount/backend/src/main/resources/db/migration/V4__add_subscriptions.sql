-- V4: Create user subscriptions table for Brainuse Pro entitlement
CREATE TABLE subscriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    plan_code VARCHAR(32) NOT NULL DEFAULT 'free',
    status VARCHAR(24) NOT NULL DEFAULT 'inactive',
    provider VARCHAR(32) NULL,
    external_token VARCHAR(255) NULL,
    started_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    trial_used TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_subscriptions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_subscriptions_user UNIQUE (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_subscriptions_status_expires ON subscriptions(status, expires_at);

-- Additive migration: Multi-Owner/Company Razorpay Payment Gateway Config, Orders, and Webhooks
CREATE TABLE IF NOT EXISTS `payment_gateway_configs` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `owner_id` VARCHAR(36) NULL,
    `provider` VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
    `key_id` VARCHAR(120) NOT NULL,
    `key_secret_enc` TEXT NOT NULL,
    `webhook_secret_enc` TEXT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
    `is_enabled` BOOLEAN NOT NULL DEFAULT true,
    `created_by_user_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `payment_gateway_configs_company_id_is_enabled_idx`(`company_id`, `is_enabled`),
    INDEX `payment_gateway_configs_owner_id_idx`(`owner_id`),
    UNIQUE INDEX `payment_gateway_configs_company_id_owner_id_provider_key`(`company_id`, `owner_id`, `provider`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_gateway_orders` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `owner_id` VARCHAR(36) NULL,
    `tenant_id` VARCHAR(36) NOT NULL,
    `invoice_id` VARCHAR(36) NULL,
    `rent_payment_id` VARCHAR(36) NULL,
    `provider` VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
    `provider_order_id` VARCHAR(150) NOT NULL,
    `provider_payment_id` VARCHAR(150) NULL,
    `idempotency_key` VARCHAR(120) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
    `status` VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    `failure_reason` VARCHAR(255) NULL,
    `paid_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `payment_gateway_orders_rent_payment_id_key`(`rent_payment_id`),
    UNIQUE INDEX `payment_gateway_orders_idempotency_key_key`(`idempotency_key`),
    INDEX `payment_gateway_orders_company_id_status_idx`(`company_id`, `status`),
    INDEX `payment_gateway_orders_tenant_id_created_at_idx`(`tenant_id`, `created_at`),
    INDEX `payment_gateway_orders_owner_id_idx`(`owner_id`),
    UNIQUE INDEX `payment_gateway_orders_provider_provider_order_id_key`(`provider`, `provider_order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_webhook_events` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NULL,
    `gateway_order_id` VARCHAR(36) NULL,
    `provider` VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
    `external_event_id` VARCHAR(150) NOT NULL,
    `event_type` VARCHAR(100) NOT NULL,
    `signature_valid` BOOLEAN NOT NULL DEFAULT false,
    `payload` JSON NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'RECEIVED',
    `error_message` TEXT NULL,
    `processed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `payment_webhook_events_status_created_at_idx`(`status`, `created_at`),
    INDEX `payment_webhook_events_gateway_order_id_idx`(`gateway_order_id`),
    INDEX `payment_webhook_events_company_id_idx`(`company_id`),
    UNIQUE INDEX `payment_webhook_events_provider_external_event_id_key`(`provider`, `external_event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `payment_gateway_configs`
    ADD CONSTRAINT `payment_gateway_configs_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `payment_gateway_configs_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `payment_gateway_orders`
    ADD CONSTRAINT `payment_gateway_orders_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `payment_gateway_orders_rent_payment_id_fkey` FOREIGN KEY (`rent_payment_id`) REFERENCES `rent_payments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `payment_webhook_events`
    ADD CONSTRAINT `payment_webhook_events_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT `payment_webhook_events_gateway_order_id_fkey` FOREIGN KEY (`gateway_order_id`) REFERENCES `payment_gateway_orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

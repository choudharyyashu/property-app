-- CreateTable
CREATE TABLE `companies` (
    `id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `plan` VARCHAR(50) NOT NULL DEFAULT 'PRO',
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `company_settings` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `late_fee_type` VARCHAR(20) NOT NULL DEFAULT 'PERCENTAGE',
    `late_fee_amount` DECIMAL(10, 2) NOT NULL DEFAULT 5.00,
    `grace_period_days` INTEGER NOT NULL DEFAULT 5,
    `mgmt_fee_pct` DECIMAL(5, 2) NOT NULL DEFAULT 8.00,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `company_settings_company_id_key`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NULL,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(50) NULL,
    `entity_name` VARCHAR(150) NULL,
    `tax_id` VARCHAR(50) NULL,
    `payout_bank_account` VARCHAR(150) NULL,
    `avatar` TEXT NULL,
    `role` ENUM('SUPER_ADMIN', 'PROPERTY_MANAGER', 'OWNER', 'TENANT', 'STAFF') NOT NULL DEFAULT 'PROPERTY_MANAGER',
    `is_verified` BOOLEAN NOT NULL DEFAULT true,
    `two_factor_active` BOOLEAN NOT NULL DEFAULT false,
    `last_active_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_company_id_role_idx`(`company_id`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `properties` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `owner_id` VARCHAR(36) NULL,
    `manager_id` VARCHAR(36) NULL,
    `name` VARCHAR(150) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(50) NOT NULL,
    `zip` VARCHAR(20) NOT NULL,
    `type` ENUM('MULTI_FAMILY', 'COMMERCIAL', 'SINGLE_FAMILY', 'LUXURY_CONDO', 'TOWNHOUSE') NOT NULL DEFAULT 'MULTI_FAMILY',
    `total_units` INTEGER NOT NULL DEFAULT 0,
    `occupied_units` INTEGER NOT NULL DEFAULT 0,
    `monthly_revenue` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `image` TEXT NULL,
    `status` ENUM('OCCUPIED', 'PARTIALLY_OCCUPIED', 'VACANT', 'MAINTENANCE') NOT NULL DEFAULT 'VACANT',
    `rating` DECIMAL(3, 2) NOT NULL DEFAULT 4.8,
    `year_built` INTEGER NULL,
    `manager` VARCHAR(150) NULL,
    `amenities` JSON NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `properties_company_id_idx`(`company_id`),
    INDEX `properties_owner_id_idx`(`owner_id`),
    INDEX `properties_manager_id_idx`(`manager_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `property_staff` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NOT NULL,
    `staff_id` VARCHAR(36) NOT NULL,
    `assigned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `property_staff_company_id_idx`(`company_id`),
    INDEX `property_staff_staff_id_idx`(`staff_id`),
    UNIQUE INDEX `property_staff_property_id_staff_id_key`(`property_id`, `staff_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `property_units` (
    `id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NOT NULL,
    `unit_number` VARCHAR(50) NOT NULL,
    `floor` INTEGER NOT NULL DEFAULT 1,
    `bedrooms` INTEGER NOT NULL DEFAULT 1,
    `bathrooms` DECIMAL(3, 1) NOT NULL DEFAULT 1.0,
    `sqft` INTEGER NOT NULL DEFAULT 650,
    `rent_amount` DECIMAL(10, 2) NOT NULL,
    `rent_due_day` INTEGER NOT NULL DEFAULT 1,
    `status` ENUM('OCCUPIED', 'VACANT', 'MAINTENANCE') NOT NULL DEFAULT 'VACANT',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `property_units_property_id_status_idx`(`property_id`, `status`),
    UNIQUE INDEX `property_units_property_id_unit_number_key`(`property_id`, `unit_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tenants` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NULL,
    `user_id` VARCHAR(36) NULL,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `alternate_phone` VARCHAR(50) NULL,
    `avatar` TEXT NULL,
    `dob` VARCHAR(50) NULL,
    `gender` VARCHAR(20) NULL,
    `nationality` VARCHAR(100) NULL DEFAULT 'American',
    `id_type` VARCHAR(50) NULL,
    `id_number` VARCHAR(100) NULL,
    `emergency_contact` VARCHAR(150) NULL,
    `emergency_relation` VARCHAR(50) NULL,
    `emergency_phone` VARCHAR(50) NULL,
    `employer_name` VARCHAR(150) NULL,
    `job_position` VARCHAR(100) NULL,
    `monthly_income` VARCHAR(50) NULL,
    `employment_status` VARCHAR(50) NULL DEFAULT 'Full-Time',
    `current_address` VARCHAR(255) NULL,
    `previous_address` VARCHAR(255) NULL,
    `pets` JSON NULL,
    `vehicles` JSON NULL,
    `photo_file` VARCHAR(255) NULL,
    `gov_id_file` VARCHAR(255) NULL,
    `income_proof_file` VARCHAR(255) NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'Active',
    `verified` BOOLEAN NOT NULL DEFAULT true,
    `balance` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `tenants_user_id_key`(`user_id`),
    INDEX `tenants_company_id_idx`(`company_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leases` (
    `id` VARCHAR(36) NOT NULL,
    `unit_id` VARCHAR(36) NOT NULL,
    `tenant_id` VARCHAR(36) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `monthly_rent` DECIMAL(10, 2) NOT NULL,
    `security_deposit` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `status` ENUM('ACTIVE', 'EXPIRING_SOON', 'RENEWAL_SENT', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `leases_unit_id_idx`(`unit_id`),
    INDEX `leases_tenant_id_idx`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rent_invoices` (
    `id` VARCHAR(36) NOT NULL,
    `lease_id` VARCHAR(36) NOT NULL,
    `invoice_no` VARCHAR(50) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `due_date` DATE NOT NULL,
    `status` ENUM('PAID', 'PENDING', 'OVERDUE') NOT NULL DEFAULT 'PENDING',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rent_invoices_invoice_no_key`(`invoice_no`),
    INDEX `rent_invoices_lease_id_idx`(`lease_id`),
    INDEX `rent_invoices_status_due_date_idx`(`status`, `due_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rent_payments` (
    `id` VARCHAR(36) NOT NULL,
    `invoice_id` VARCHAR(36) NULL,
    `tenant_id` VARCHAR(36) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `paid_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` ENUM('PAID', 'PENDING', 'OVERDUE') NOT NULL DEFAULT 'PAID',
    `method` ENUM('ACH_BANK_TRANSFER', 'CREDIT_CARD', 'AUTO_PAY', 'CHECK', 'CASH') NULL DEFAULT 'ACH_BANK_TRANSFER',
    `reference_no` VARCHAR(100) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rent_payments_tenant_id_idx`(`tenant_id`),
    INDEX `rent_payments_paid_date_idx`(`paid_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `maintenance_requests` (
    `id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NOT NULL,
    `tenant_id` VARCHAR(36) NULL,
    `title` VARCHAR(200) NOT NULL,
    `category` ENUM('PLUMBING', 'ELECTRICAL', 'HVAC', 'APPLIANCE', 'STRUCTURAL', 'GENERAL') NOT NULL DEFAULT 'GENERAL',
    `priority` ENUM('URGENT', 'HIGH', 'MEDIUM', 'LOW') NOT NULL DEFAULT 'MEDIUM',
    `status` ENUM('OPEN', 'IN_PROGRESS', 'SCHEDULED', 'COMPLETED') NOT NULL DEFAULT 'OPEN',
    `reported_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `estimated_cost` DECIMAL(10, 2) NULL,
    `description` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `maintenance_requests_property_id_status_idx`(`property_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `work_orders` (
    `id` VARCHAR(36) NOT NULL,
    `request_id` VARCHAR(36) NOT NULL,
    `assigned_user_id` VARCHAR(36) NULL,
    `instructions` TEXT NULL,
    `status` ENUM('OPEN', 'IN_PROGRESS', 'SCHEDULED', 'COMPLETED') NOT NULL DEFAULT 'OPEN',
    `scheduled_date` DATETIME(3) NULL,
    `completed_date` DATETIME(3) NULL,
    `actual_cost` DECIMAL(10, 2) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `work_orders_request_id_idx`(`request_id`),
    INDEX `work_orders_assigned_user_id_idx`(`assigned_user_id`),
    INDEX `work_orders_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stored_documents` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NULL,
    `tenant_id` VARCHAR(36) NULL,
    `lease_id` VARCHAR(36) NULL,
    `uploaded_by_user_id` VARCHAR(36) NULL,
    `name` VARCHAR(255) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `property_name` VARCHAR(150) NULL,
    `file_url` TEXT NOT NULL,
    `storage_key` VARCHAR(255) NULL,
    `mime_type` VARCHAR(120) NULL,
    `file_size` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `stored_documents_company_id_idx`(`company_id`),
    INDEX `stored_documents_property_id_idx`(`property_id`),
    INDEX `stored_documents_tenant_id_idx`(`tenant_id`),
    INDEX `stored_documents_lease_id_idx`(`lease_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` VARCHAR(36) NOT NULL,
    `user_id` VARCHAR(36) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `read` BOOLEAN NOT NULL DEFAULT false,
    `action_route` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notifications_user_id_read_idx`(`user_id`, `read`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `visitor_passes` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `tenant_id` VARCHAR(36) NOT NULL,
    `visitor_name` VARCHAR(150) NOT NULL,
    `visitor_phone` VARCHAR(50) NULL,
    `purpose` VARCHAR(200) NULL,
    `visit_date` DATETIME(3) NOT NULL,
    `pass_code` VARCHAR(32) NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `visitor_passes_tenant_id_idx`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `package_deliveries` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `tenant_id` VARCHAR(36) NOT NULL,
    `carrier` VARCHAR(100) NOT NULL,
    `tracking_no` VARCHAR(120) NULL,
    `description` VARCHAR(255) NULL,
    `locker_code` VARCHAR(32) NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'RECEIVED',
    `received_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `collected_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `package_deliveries_tenant_id_idx`(`tenant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leads` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NULL,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NULL,
    `source` VARCHAR(80) NOT NULL DEFAULT 'Website',
    `stage` VARCHAR(50) NOT NULL DEFAULT 'NEW',
    `status` VARCHAR(40) NOT NULL DEFAULT 'ACTIVE',
    `budget` DECIMAL(10, 2) NULL,
    `desired_move_in` DATE NULL,
    `follow_up_date` DATETIME(3) NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `leads_stage_idx`(`stage`),
    INDEX `leads_company_id_stage_idx`(`company_id`, `stage`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lease_applications` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NULL,
    `unit_id` VARCHAR(36) NULL,
    `applicant_name` VARCHAR(150) NOT NULL,
    `applicant_email` VARCHAR(255) NOT NULL,
    `applicant_phone` VARCHAR(50) NULL,
    `monthly_income` DECIMAL(10, 2) NULL,
    `employer_name` VARCHAR(150) NULL,
    `desired_start_date` DATE NULL,
    `proposed_rent` DECIMAL(10, 2) NULL,
    `status` VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    `review_notes` TEXT NULL,
    `reviewed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `lease_applications_status_idx`(`status`),
    INDEX `lease_applications_company_id_status_idx`(`company_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tenant_screenings` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `application_id` VARCHAR(36) NULL,
    `tenant_id` VARCHAR(36) NULL,
    `applicant_name` VARCHAR(150) NOT NULL,
    `credit_score` INTEGER NULL,
    `background_status` VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    `eviction_history` BOOLEAN NOT NULL DEFAULT false,
    `income_verified` BOOLEAN NOT NULL DEFAULT false,
    `status` VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    `summary` TEXT NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `tenant_screenings_status_idx`(`status`),
    INDEX `tenant_screenings_company_id_status_idx`(`company_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `chat_conversations` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `participant_a_id` VARCHAR(36) NULL,
    `participant_b_id` VARCHAR(36) NULL,
    `name` VARCHAR(150) NOT NULL,
    `role` VARCHAR(80) NOT NULL,
    `property_unit` VARCHAR(200) NOT NULL,
    `avatar_initials` VARCHAR(8) NOT NULL,
    `avatar_color` VARCHAR(20) NOT NULL DEFAULT '#3B82F6',
    `online_status` VARCHAR(20) NOT NULL DEFAULT 'online',
    `unread_count` INTEGER NOT NULL DEFAULT 0,
    `last_message` TEXT NULL,
    `last_time` VARCHAR(60) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `chat_conversations_company_id_updated_at_idx`(`company_id`, `updated_at`),
    INDEX `chat_conversations_company_id_participant_a_id_participant_b_idx`(`company_id`, `participant_a_id`, `participant_b_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `chat_messages` (
    `id` VARCHAR(36) NOT NULL,
    `conversation_id` VARCHAR(36) NOT NULL,
    `sender_user_id` VARCHAR(36) NULL,
    `sender` VARCHAR(20) NOT NULL,
    `text` TEXT NOT NULL,
    `timestamp_label` VARCHAR(60) NOT NULL,
    `status` VARCHAR(20) NULL DEFAULT 'sent',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `chat_messages_conversation_id_created_at_idx`(`conversation_id`, `created_at`),
    INDEX `chat_messages_sender_user_id_idx`(`sender_user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `broadcast_records` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `channel` VARCHAR(60) NOT NULL,
    `recipients` VARCHAR(150) NOT NULL,
    `sent_at_label` VARCHAR(60) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `broadcast_records_company_id_created_at_idx`(`company_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expenses` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NOT NULL,
    `unit_id` VARCHAR(36) NULL,
    `work_order_id` VARCHAR(36) NULL,
    `category` VARCHAR(80) NOT NULL,
    `vendor_name` VARCHAR(150) NOT NULL,
    `description` VARCHAR(255) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paid_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `expense_date` DATE NOT NULL,
    `due_date` DATE NULL,
    `payment_status` VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    `payment_method` VARCHAR(50) NULL,
    `is_recurring` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `expenses_company_id_property_id_idx`(`company_id`, `property_id`),
    INDEX `expenses_expense_date_idx`(`expense_date`),
    INDEX `expenses_payment_status_idx`(`payment_status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `property_inspections` (
    `id` VARCHAR(36) NOT NULL,
    `company_id` VARCHAR(36) NOT NULL,
    `property_id` VARCHAR(36) NOT NULL,
    `unit_id` VARCHAR(36) NULL,
    `inspector_id` VARCHAR(36) NULL,
    `scheduled_date` DATETIME(3) NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    `notes` TEXT NULL,
    `findings` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `property_inspections_company_id_property_id_idx`(`company_id`, `property_id`),
    INDEX `property_inspections_scheduled_date_idx`(`scheduled_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_health_checks` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `status` VARCHAR(20) NOT NULL,
    `checked_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `company_settings` ADD CONSTRAINT `company_settings_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `properties` ADD CONSTRAINT `properties_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `properties` ADD CONSTRAINT `properties_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `properties` ADD CONSTRAINT `properties_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_staff` ADD CONSTRAINT `property_staff_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_staff` ADD CONSTRAINT `property_staff_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_staff` ADD CONSTRAINT `property_staff_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_units` ADD CONSTRAINT `property_units_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tenants` ADD CONSTRAINT `tenants_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tenants` ADD CONSTRAINT `tenants_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leases` ADD CONSTRAINT `leases_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `property_units`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leases` ADD CONSTRAINT `leases_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rent_invoices` ADD CONSTRAINT `rent_invoices_lease_id_fkey` FOREIGN KEY (`lease_id`) REFERENCES `leases`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rent_payments` ADD CONSTRAINT `rent_payments_invoice_id_fkey` FOREIGN KEY (`invoice_id`) REFERENCES `rent_invoices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rent_payments` ADD CONSTRAINT `rent_payments_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `maintenance_requests` ADD CONSTRAINT `maintenance_requests_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `maintenance_requests` ADD CONSTRAINT `maintenance_requests_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `work_orders` ADD CONSTRAINT `work_orders_request_id_fkey` FOREIGN KEY (`request_id`) REFERENCES `maintenance_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `work_orders` ADD CONSTRAINT `work_orders_assigned_user_id_fkey` FOREIGN KEY (`assigned_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stored_documents` ADD CONSTRAINT `stored_documents_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stored_documents` ADD CONSTRAINT `stored_documents_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stored_documents` ADD CONSTRAINT `stored_documents_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stored_documents` ADD CONSTRAINT `stored_documents_lease_id_fkey` FOREIGN KEY (`lease_id`) REFERENCES `leases`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stored_documents` ADD CONSTRAINT `stored_documents_uploaded_by_user_id_fkey` FOREIGN KEY (`uploaded_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `visitor_passes` ADD CONSTRAINT `visitor_passes_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `visitor_passes` ADD CONSTRAINT `visitor_passes_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_deliveries` ADD CONSTRAINT `package_deliveries_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package_deliveries` ADD CONSTRAINT `package_deliveries_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leads` ADD CONSTRAINT `leads_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leads` ADD CONSTRAINT `leads_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lease_applications` ADD CONSTRAINT `lease_applications_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lease_applications` ADD CONSTRAINT `lease_applications_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lease_applications` ADD CONSTRAINT `lease_applications_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `property_units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tenant_screenings` ADD CONSTRAINT `tenant_screenings_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tenant_screenings` ADD CONSTRAINT `tenant_screenings_application_id_fkey` FOREIGN KEY (`application_id`) REFERENCES `lease_applications`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tenant_screenings` ADD CONSTRAINT `tenant_screenings_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `chat_conversations` ADD CONSTRAINT `chat_conversations_participant_a_id_fkey` FOREIGN KEY (`participant_a_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `chat_conversations` ADD CONSTRAINT `chat_conversations_participant_b_id_fkey` FOREIGN KEY (`participant_b_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `chat_messages` ADD CONSTRAINT `chat_messages_conversation_id_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `chat_messages` ADD CONSTRAINT `chat_messages_sender_user_id_fkey` FOREIGN KEY (`sender_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `property_units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_work_order_id_fkey` FOREIGN KEY (`work_order_id`) REFERENCES `work_orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_inspections` ADD CONSTRAINT `property_inspections_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_inspections` ADD CONSTRAINT `property_inspections_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_inspections` ADD CONSTRAINT `property_inspections_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `property_units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `property_inspections` ADD CONSTRAINT `property_inspections_inspector_id_fkey` FOREIGN KEY (`inspector_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 30, 2026 at 11:29 AM
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `propertyappdb`
--

-- --------------------------------------------------------

--
-- Table structure for table `companies`
--

CREATE TABLE `companies` (
  `id` varchar(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `plan` varchar(50) NOT NULL DEFAULT 'PRO',
  `status` varchar(30) NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `companies`
--

INSERT INTO `companies` (`id`, `name`, `plan`, `status`, `created_at`, `updated_at`) VALUES
('comp-skyline-001', 'Skyline Properties Inc.', 'ENTERPRISE', 'ACTIVE', '2026-11-30 07:26:15.793', '2026-11-30 07:26:15.793');

-- --------------------------------------------------------

--
-- Table structure for table `company_settings`
--

CREATE TABLE `company_settings` (
  `id` varchar(36) NOT NULL,
  `company_id` varchar(36) NOT NULL,
  `late_fee_type` varchar(20) NOT NULL DEFAULT 'PERCENTAGE',
  `late_fee_amount` decimal(10,2) NOT NULL DEFAULT 5.00,
  `grace_period_days` int(11) NOT NULL DEFAULT 5,
  `mgmt_fee_pct` decimal(5,2) NOT NULL DEFAULT 8.00,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `company_settings`
--

INSERT INTO `company_settings` (`id`, `company_id`, `late_fee_type`, `late_fee_amount`, `grace_period_days`, `mgmt_fee_pct`, `created_at`, `updated_at`) VALUES
('a40e9c62-c90d-47fa-a2c1-5b650cfd544d', 'comp-skyline-001', 'PERCENTAGE', 5.00, 5, 8.00, '2026-11-30 07:26:15.793', '2026-11-30 07:26:15.793');

-- --------------------------------------------------------

--
-- Table structure for table `leases`
--

CREATE TABLE `leases` (
  `id` varchar(36) NOT NULL,
  `unit_id` varchar(36) NOT NULL,
  `tenant_id` varchar(36) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `monthly_rent` decimal(10,2) NOT NULL,
  `security_deposit` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('ACTIVE','EXPIRING_SOON','RENEWAL_SENT','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `leases`
--

INSERT INTO `leases` (`id`, `unit_id`, `tenant_id`, `start_date`, `end_date`, `monthly_rent`, `security_deposit`, `status`, `created_at`, `updated_at`) VALUES
('lease-sarah-001', 'unit-skyline-101', 'tenant-sarah-001', '2026-01-01', '2026-12-31', 2200.00, 2200.00, 'ACTIVE', '2026-11-30 07:26:16.183', '2026-11-30 07:26:16.183');

-- --------------------------------------------------------

--
-- Table structure for table `maintenance_requests`
--

CREATE TABLE `maintenance_requests` (
  `id` varchar(36) NOT NULL,
  `property_id` varchar(36) NOT NULL,
  `tenant_id` varchar(36) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `category` enum('PLUMBING','ELECTRICAL','HVAC','APPLIANCE','STRUCTURAL','GENERAL') NOT NULL DEFAULT 'GENERAL',
  `priority` enum('URGENT','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
  `status` enum('OPEN','IN_PROGRESS','SCHEDULED','COMPLETED') NOT NULL DEFAULT 'OPEN',
  `reported_date` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `estimated_cost` decimal(10,2) DEFAULT NULL,
  `description` text NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` varchar(36) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) NOT NULL,
  `read` tinyint(1) NOT NULL DEFAULT 0,
  `action_route` varchar(255) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `properties`
--

CREATE TABLE `properties` (
  `id` varchar(36) NOT NULL,
  `company_id` varchar(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `address` varchar(255) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(50) NOT NULL,
  `zip` varchar(20) NOT NULL,
  `type` enum('MULTI_FAMILY','COMMERCIAL','SINGLE_FAMILY','LUXURY_CONDO','TOWNHOUSE') NOT NULL DEFAULT 'MULTI_FAMILY',
  `total_units` int(11) NOT NULL DEFAULT 0,
  `occupied_units` int(11) NOT NULL DEFAULT 0,
  `monthly_revenue` decimal(12,2) NOT NULL DEFAULT 0.00,
  `image` text DEFAULT NULL,
  `status` enum('OCCUPIED','PARTIALLY_OCCUPIED','VACANT','MAINTENANCE') NOT NULL DEFAULT 'VACANT',
  `rating` decimal(3,2) NOT NULL DEFAULT 4.80,
  `year_built` int(11) DEFAULT NULL,
  `manager` varchar(150) DEFAULT NULL,
  `amenities` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`amenities`)),
  `description` text DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `properties`
--

INSERT INTO `properties` (`id`, `company_id`, `name`, `address`, `city`, `state`, `zip`, `type`, `total_units`, `occupied_units`, `monthly_revenue`, `image`, `status`, `rating`, `year_built`, `manager`, `amenities`, `description`, `created_at`, `updated_at`) VALUES
('3e0cd31a-db37-4488-b355-d69a968f597d', 'comp-skyline-001', 'demodraftnewedit', '123, Bhopal, MP', 'Austin', 'TX', '78701', 'MULTI_FAMILY', 1, 0, 0.00, NULL, 'VACANT', 4.80, NULL, 'Amalfi Arvelo Castillo', NULL, NULL, '2026-11-30 09:31:42.628', '2026-11-30 10:11:57.181'),
('fbda239c-221a-4728-814e-f09dae74fcf0', 'comp-skyline-001', 'sumitnew', 'Dwarkapuri', 'Indore', 'Madhya pradesh', '452009', 'MULTI_FAMILY', 2, 0, 0.00, NULL, 'OCCUPIED', 4.80, NULL, 'Amalfi Arvelo Castillo', NULL, NULL, '2026-11-30 09:23:18.752', '2026-11-30 10:05:44.890'),
('prop-grand-horizon-002', 'comp-skyline-001', 'Grand Horizon Estates', '1204 Sunset Blvd', 'Dallas', 'TX', '75201', 'LUXURY_CONDO', 12, 11, 26000.00, NULL, 'OCCUPIED', 4.80, 2022, 'Amalfi Arvelo Castillo', NULL, 'Gated luxury condo community with tennis courts and concierge services.', '2026-11-30 08:56:44.630', '2026-11-30 08:56:44.630'),
('prop-oakridge-suites-003', 'comp-skyline-001', 'Oakridge Luxury Suites', '450 North Oakway', 'Houston', 'TX', '77002', 'COMMERCIAL', 8, 7, 34000.00, NULL, 'OCCUPIED', 4.70, 2020, 'Amalfi Arvelo Castillo', NULL, 'Modern mixed-use commercial and executive residential suites.', '2026-11-30 08:56:44.654', '2026-11-30 08:56:44.654'),
('prop-skyline-tower-001', 'comp-skyline-001', 'Skyline Tower & Residences', '742 Evergreen Terrace', 'Austin', 'TX', '78701', 'MULTI_FAMILY', 24, 22, 48500.00, NULL, 'OCCUPIED', 4.90, 2021, 'Amalfi Arvelo Castillo', NULL, 'Luxury high-rise residential complex featuring smart units, rooftop lounge, and infinity pool.', '2026-11-30 07:26:16.167', '2026-11-30 07:26:16.167');

-- --------------------------------------------------------

--
-- Table structure for table `property_units`
--

CREATE TABLE `property_units` (
  `id` varchar(36) NOT NULL,
  `property_id` varchar(36) NOT NULL,
  `unit_number` varchar(50) NOT NULL,
  `bedrooms` int(11) NOT NULL DEFAULT 1,
  `bathrooms` decimal(3,1) NOT NULL DEFAULT 1.0,
  `sqft` int(11) NOT NULL DEFAULT 650,
  `rent_amount` decimal(10,2) NOT NULL,
  `status` enum('OCCUPIED','VACANT','MAINTENANCE') NOT NULL DEFAULT 'VACANT',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `floor` int(11) NOT NULL DEFAULT 1,
  `rent_due_day` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `property_units`
--

INSERT INTO `property_units` (`id`, `property_id`, `unit_number`, `bedrooms`, `bathrooms`, `sqft`, `rent_amount`, `status`, `created_at`, `updated_at`, `floor`, `rent_due_day`) VALUES
('3900a28b-ae42-4796-938e-b6953999208a', 'fbda239c-221a-4728-814e-f09dae74fcf0', '189999', 2, 2.0, 850, 1800.00, 'VACANT', '2026-11-30 09:26:17.087', '2026-11-30 10:14:12.328', 1, 1),
('unit-horizon-201', 'prop-grand-horizon-002', '201', 3, 2.5, 1450, 2850.00, 'OCCUPIED', '2026-11-30 08:56:44.643', '2026-11-30 08:56:44.643', 1, 1),
('unit-oakridge-a', 'prop-oakridge-suites-003', 'Suite-A', 1, 1.0, 750, 3200.00, 'OCCUPIED', '2026-11-30 08:56:44.664', '2026-11-30 08:56:44.664', 1, 1),
('unit-skyline-101', 'prop-skyline-tower-001', '101', 2, 2.0, 980, 2200.00, 'OCCUPIED', '2026-11-30 07:26:16.175', '2026-11-30 07:26:16.175', 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `rent_invoices`
--

CREATE TABLE `rent_invoices` (
  `id` varchar(36) NOT NULL,
  `lease_id` varchar(36) NOT NULL,
  `invoice_no` varchar(50) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `due_date` date NOT NULL,
  `status` enum('PAID','PENDING','OVERDUE') NOT NULL DEFAULT 'PENDING',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rent_payments`
--

CREATE TABLE `rent_payments` (
  `id` varchar(36) NOT NULL,
  `invoice_id` varchar(36) DEFAULT NULL,
  `tenant_id` varchar(36) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `paid_date` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `status` enum('PAID','PENDING','OVERDUE') NOT NULL DEFAULT 'PAID',
  `method` enum('ACH_BANK_TRANSFER','CREDIT_CARD','AUTO_PAY','CHECK','CASH') DEFAULT 'ACH_BANK_TRANSFER',
  `reference_no` varchar(100) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stored_documents`
--

CREATE TABLE `stored_documents` (
  `id` varchar(36) NOT NULL,
  `company_id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `property_name` varchar(150) DEFAULT NULL,
  `file_url` text NOT NULL,
  `file_size` varchar(50) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tenants`
--

CREATE TABLE `tenants` (
  `id` varchar(36) NOT NULL,
  `user_id` varchar(36) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `avatar` text DEFAULT NULL,
  `emergency_contact` varchar(150) DEFAULT NULL,
  `verified` tinyint(1) NOT NULL DEFAULT 1,
  `balance` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `alternate_phone` varchar(50) DEFAULT NULL,
  `current_address` varchar(255) DEFAULT NULL,
  `dob` varchar(50) DEFAULT NULL,
  `emergency_phone` varchar(50) DEFAULT NULL,
  `emergency_relation` varchar(50) DEFAULT NULL,
  `employer_name` varchar(150) DEFAULT NULL,
  `employment_status` varchar(50) DEFAULT 'Full-Time',
  `gender` varchar(20) DEFAULT NULL,
  `gov_id_file` varchar(255) DEFAULT NULL,
  `id_number` varchar(100) DEFAULT NULL,
  `id_type` varchar(50) DEFAULT NULL,
  `income_proof_file` varchar(255) DEFAULT NULL,
  `job_position` varchar(100) DEFAULT NULL,
  `monthly_income` varchar(50) DEFAULT NULL,
  `nationality` varchar(100) DEFAULT 'American',
  `pets` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`pets`)),
  `photo_file` varchar(255) DEFAULT NULL,
  `previous_address` varchar(255) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'Active',
  `vehicles` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`vehicles`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenants`
--

INSERT INTO `tenants` (`id`, `user_id`, `name`, `email`, `phone`, `avatar`, `emergency_contact`, `verified`, `balance`, `created_at`, `updated_at`, `alternate_phone`, `current_address`, `dob`, `emergency_phone`, `emergency_relation`, `employer_name`, `employment_status`, `gender`, `gov_id_file`, `id_number`, `id_type`, `income_proof_file`, `job_position`, `monthly_income`, `nationality`, `pets`, `photo_file`, `previous_address`, `status`, `vehicles`) VALUES
('tenant-sarah-001', 'usr-tenant-001', 'Sarah Jenkins', 'tenant@skylineapartments.com', '(555) 345-6789', NULL, 'Robert Jenkins - (555) 999-1122', 1, 0.00, '2026-11-30 07:26:16.183', '2026-11-30 07:26:16.183', NULL, NULL, NULL, NULL, NULL, NULL, 'Full-Time', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'American', NULL, NULL, NULL, 'Active', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(36) NOT NULL,
  `company_id` varchar(36) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `avatar` text DEFAULT NULL,
  `role` enum('SUPER_ADMIN','PROPERTY_MANAGER','OWNER','TENANT','STAFF','COLLECTION','ADMIN') NOT NULL DEFAULT 'PROPERTY_MANAGER',
  `is_verified` tinyint(1) NOT NULL DEFAULT 1,
  `two_factor_active` tinyint(1) NOT NULL DEFAULT 0,
  `last_active_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `company_id`, `email`, `password_hash`, `full_name`, `phone`, `avatar`, `role`, `is_verified`, `two_factor_active`, `last_active_at`, `created_at`, `updated_at`) VALUES
('usr-admin-001', 'comp-skyline-001', 'admin@gmail.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'System Administrator', '(555) 000-0001', NULL, 'SUPER_ADMIN', 1, 0, NULL, '2026-11-30 07:26:16.115', '2026-11-30 08:56:44.563'),
('usr-collection-001', 'comp-skyline-001', 'recovery@whatslandlord.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'Alex Morgan', '(555) 567-8901', NULL, 'COLLECTION', 1, 0, NULL, '2026-11-30 07:26:16.161', '2026-11-30 08:56:44.605'),
('usr-manager-001', 'comp-skyline-001', 'manager@skylineapartments.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'Amalfi Arvelo Castillo', '(555) 123-4567', NULL, 'PROPERTY_MANAGER', 1, 0, '2026-11-30 10:12:52.296', '2026-11-30 07:26:16.138', '2026-11-30 10:12:52.299'),
('usr-owner-001', 'comp-skyline-001', 'owner@divinerealestate.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'David Vance', '(555) 234-5678', NULL, 'OWNER', 1, 0, NULL, '2026-11-30 07:26:16.144', '2026-11-30 08:56:44.584'),
('usr-staff-001', 'comp-skyline-001', 'staff@skylineapartments.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'Marcus Miller', '(555) 456-7890', NULL, 'STAFF', 1, 0, NULL, '2026-11-30 07:26:16.156', '2026-11-30 08:56:44.599'),
('usr-superadmin-001', 'comp-skyline-001', 'superadmin@whatslandlord.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'Platform Master', '(555) 000-0002', NULL, 'SUPER_ADMIN', 1, 0, NULL, '2026-11-30 07:26:16.132', '2026-11-30 08:56:44.572'),
('usr-tenant-001', 'comp-skyline-001', 'tenant@skylineapartments.com', '$2b$10$/MjP4zHyznbYOvYoqweaVeqly7yu4Ga1csbyqd/dlmT73BDPIygfa', 'Sarah Jenkins', '(555) 345-6789', NULL, 'TENANT', 1, 0, NULL, '2026-11-30 07:26:16.151', '2026-11-30 08:56:44.591');

-- --------------------------------------------------------

--
-- Table structure for table `work_orders`
--

CREATE TABLE `work_orders` (
  `id` varchar(36) NOT NULL,
  `request_id` varchar(36) NOT NULL,
  `assigned_user_id` varchar(36) DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `status` enum('OPEN','IN_PROGRESS','SCHEDULED','COMPLETED') NOT NULL DEFAULT 'OPEN',
  `scheduled_date` datetime(3) DEFAULT NULL,
  `completed_date` datetime(3) DEFAULT NULL,
  `actual_cost` decimal(10,2) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `_health_checks`
--

CREATE TABLE `_health_checks` (
  `id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL,
  `checked_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `companies`
--
ALTER TABLE `companies`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `company_settings`
--
ALTER TABLE `company_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `company_settings_company_id_key` (`company_id`);

--
-- Indexes for table `leases`
--
ALTER TABLE `leases`
  ADD PRIMARY KEY (`id`),
  ADD KEY `leases_unit_id_idx` (`unit_id`),
  ADD KEY `leases_tenant_id_idx` (`tenant_id`);

--
-- Indexes for table `maintenance_requests`
--
ALTER TABLE `maintenance_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `maintenance_requests_property_id_status_idx` (`property_id`,`status`),
  ADD KEY `maintenance_requests_tenant_id_fkey` (`tenant_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_user_id_read_idx` (`user_id`,`read`);

--
-- Indexes for table `properties`
--
ALTER TABLE `properties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `properties_company_id_idx` (`company_id`);

--
-- Indexes for table `property_units`
--
ALTER TABLE `property_units`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `property_units_property_id_unit_number_key` (`property_id`,`unit_number`),
  ADD KEY `property_units_property_id_status_idx` (`property_id`,`status`);

--
-- Indexes for table `rent_invoices`
--
ALTER TABLE `rent_invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `rent_invoices_invoice_no_key` (`invoice_no`),
  ADD KEY `rent_invoices_status_due_date_idx` (`status`,`due_date`),
  ADD KEY `rent_invoices_lease_id_fkey` (`lease_id`);

--
-- Indexes for table `rent_payments`
--
ALTER TABLE `rent_payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `rent_payments_tenant_id_idx` (`tenant_id`),
  ADD KEY `rent_payments_paid_date_idx` (`paid_date`),
  ADD KEY `rent_payments_invoice_id_fkey` (`invoice_id`);

--
-- Indexes for table `stored_documents`
--
ALTER TABLE `stored_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `stored_documents_company_id_fkey` (`company_id`);

--
-- Indexes for table `tenants`
--
ALTER TABLE `tenants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tenants_user_id_key` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_key` (`email`),
  ADD KEY `users_company_id_role_idx` (`company_id`,`role`);

--
-- Indexes for table `work_orders`
--
ALTER TABLE `work_orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `work_orders_request_id_fkey` (`request_id`),
  ADD KEY `work_orders_assigned_user_id_fkey` (`assigned_user_id`);

--
-- Indexes for table `_health_checks`
--
ALTER TABLE `_health_checks`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `_health_checks`
--
ALTER TABLE `_health_checks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `company_settings`
--
ALTER TABLE `company_settings`
  ADD CONSTRAINT `company_settings_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `leases`
--
ALTER TABLE `leases`
  ADD CONSTRAINT `leases_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `leases_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `property_units` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `maintenance_requests`
--
ALTER TABLE `maintenance_requests`
  ADD CONSTRAINT `maintenance_requests_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `maintenance_requests_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `properties`
--
ALTER TABLE `properties`
  ADD CONSTRAINT `properties_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `property_units`
--
ALTER TABLE `property_units`
  ADD CONSTRAINT `property_units_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `rent_invoices`
--
ALTER TABLE `rent_invoices`
  ADD CONSTRAINT `rent_invoices_lease_id_fkey` FOREIGN KEY (`lease_id`) REFERENCES `leases` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `rent_payments`
--
ALTER TABLE `rent_payments`
  ADD CONSTRAINT `rent_payments_invoice_id_fkey` FOREIGN KEY (`invoice_id`) REFERENCES `rent_invoices` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `rent_payments_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `stored_documents`
--
ALTER TABLE `stored_documents`
  ADD CONSTRAINT `stored_documents_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `tenants`
--
ALTER TABLE `tenants`
  ADD CONSTRAINT `tenants_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `work_orders`
--
ALTER TABLE `work_orders`
  ADD CONSTRAINT `work_orders_assigned_user_id_fkey` FOREIGN KEY (`assigned_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `work_orders_request_id_fkey` FOREIGN KEY (`request_id`) REFERENCES `maintenance_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

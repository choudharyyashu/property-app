CREATE TABLE `rent_payment_allocations` (
    `id` VARCHAR(36) NOT NULL,
    `payment_id` VARCHAR(36) NOT NULL,
    `invoice_id` VARCHAR(36) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rent_payment_allocations_payment_id_invoice_id_idx`(`payment_id`, `invoice_id`),
    INDEX `rent_payment_allocations_invoice_id_idx`(`invoice_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `rent_invoices`
    (`id`, `lease_id`, `invoice_no`, `amount`, `due_date`, `status`, `created_at`, `updated_at`)
SELECT
    UUID(),
    `lease_id`,
    CONCAT('OPEN-', `tenant_id`),
    `balance`,
    `start_date`,
    'PENDING',
    CURRENT_TIMESTAMP(3),
    CURRENT_TIMESTAMP(3)
FROM (
    SELECT
        t.`id` AS `tenant_id`,
        t.`balance` AS `balance`,
        l.`id` AS `lease_id`,
        l.`start_date` AS `start_date`,
        ROW_NUMBER() OVER (
            PARTITION BY t.`id`
            ORDER BY CASE WHEN l.`status` = 'ACTIVE' THEN 0 ELSE 1 END, l.`created_at` DESC, l.`id`
        ) AS `lease_rank`
    FROM `tenants` t
    INNER JOIN `leases` l ON l.`tenant_id` = t.`id`
    WHERE t.`balance` > 0
      AND NOT EXISTS (
          SELECT 1
          FROM `rent_invoices` i
          WHERE i.`invoice_no` = CONCAT('OPEN-', t.`id`)
      )
) AS `legacy_opening_balances`
WHERE `lease_rank` = 1;

INSERT INTO `rent_payment_allocations` (`id`, `payment_id`, `invoice_id`, `amount`, `created_at`)
SELECT UUID(), `payment_id`, `invoice_id`, `allocated_amount`, CURRENT_TIMESTAMP(3)
FROM (
    SELECT
        p.`id` AS `payment_id`,
        p.`invoice_id` AS `invoice_id`,
        LEAST(
            p.`amount`,
            GREATEST(
                i.`amount` - COALESCE(
                    SUM(p.`amount`) OVER (
                        PARTITION BY p.`invoice_id`
                        ORDER BY p.`paid_date`, p.`id`
                        ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
                    ),
                    0
                ),
                0
            )
        ) AS `allocated_amount`
    FROM `rent_payments` p
    INNER JOIN `rent_invoices` i ON i.`id` = p.`invoice_id`
    WHERE p.`status` = 'PAID'
) AS `legacy_allocations`
WHERE `allocated_amount` > 0;

INSERT INTO `rent_payment_allocations` (`id`, `payment_id`, `invoice_id`, `amount`, `created_at`)
SELECT
    UUID(),
    `payment_ranges`.`payment_id`,
    `invoice_ranges`.`invoice_id`,
    LEAST(`payment_ranges`.`credit_end`, `invoice_ranges`.`due_end`)
        - GREATEST(`payment_ranges`.`credit_start`, `invoice_ranges`.`due_start`),
    CURRENT_TIMESTAMP(3)
FROM (
    SELECT
        `remaining_payments`.`payment_id`,
        `remaining_payments`.`tenant_id`,
        `remaining_payments`.`credit_amount`,
        COALESCE(
            SUM(`remaining_payments`.`credit_amount`) OVER (
                PARTITION BY `remaining_payments`.`tenant_id`
                ORDER BY `remaining_payments`.`paid_date`, `remaining_payments`.`payment_id`
                ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
            ),
            0
        ) AS `credit_start`,
        SUM(`remaining_payments`.`credit_amount`) OVER (
            PARTITION BY `remaining_payments`.`tenant_id`
            ORDER BY `remaining_payments`.`paid_date`, `remaining_payments`.`payment_id`
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS `credit_end`
    FROM (
        SELECT
            p.`id` AS `payment_id`,
            p.`tenant_id` AS `tenant_id`,
            p.`paid_date` AS `paid_date`,
            GREATEST(p.`amount` - COALESCE(SUM(a.`amount`), 0), 0) AS `credit_amount`
        FROM `rent_payments` p
        LEFT JOIN `rent_payment_allocations` a ON a.`payment_id` = p.`id`
        WHERE p.`status` = 'PAID'
        GROUP BY p.`id`, p.`tenant_id`, p.`paid_date`, p.`amount`
    ) AS `remaining_payments`
) AS `payment_ranges`
INNER JOIN (
    SELECT
        `remaining_invoices`.`invoice_id`,
        `remaining_invoices`.`tenant_id`,
        `remaining_invoices`.`due_amount`,
        COALESCE(
            SUM(`remaining_invoices`.`due_amount`) OVER (
                PARTITION BY `remaining_invoices`.`tenant_id`
                ORDER BY `remaining_invoices`.`due_date`, `remaining_invoices`.`created_at`, `remaining_invoices`.`invoice_id`
                ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
            ),
            0
        ) AS `due_start`,
        SUM(`remaining_invoices`.`due_amount`) OVER (
            PARTITION BY `remaining_invoices`.`tenant_id`
            ORDER BY `remaining_invoices`.`due_date`, `remaining_invoices`.`created_at`, `remaining_invoices`.`invoice_id`
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS `due_end`
    FROM (
        SELECT
            i.`id` AS `invoice_id`,
            l.`tenant_id` AS `tenant_id`,
            i.`due_date` AS `due_date`,
            i.`created_at` AS `created_at`,
            GREATEST(i.`amount` - COALESCE(SUM(a.`amount`), 0), 0) AS `due_amount`
        FROM `rent_invoices` i
        INNER JOIN `leases` l ON l.`id` = i.`lease_id`
        LEFT JOIN `rent_payment_allocations` a ON a.`invoice_id` = i.`id`
        GROUP BY i.`id`, l.`tenant_id`, i.`due_date`, i.`created_at`, i.`amount`
    ) AS `remaining_invoices`
) AS `invoice_ranges`
    ON `payment_ranges`.`tenant_id` = `invoice_ranges`.`tenant_id`
   AND `payment_ranges`.`credit_amount` > 0
   AND `invoice_ranges`.`due_amount` > 0
   AND `payment_ranges`.`credit_start` < `invoice_ranges`.`due_end`
   AND `payment_ranges`.`credit_end` > `invoice_ranges`.`due_start`;

UPDATE `rent_invoices` i
LEFT JOIN (
    SELECT `invoice_id`, SUM(`amount`) AS `paid_amount`
    FROM `rent_payment_allocations`
    GROUP BY `invoice_id`
) allocations ON allocations.`invoice_id` = i.`id`
SET i.`status` = 'PAID'
WHERE COALESCE(allocations.`paid_amount`, 0) >= i.`amount`;

UPDATE `tenants` t
INNER JOIN (
    SELECT
        l.`tenant_id`,
        SUM(GREATEST(i.`amount` - COALESCE(allocations.`paid_amount`, 0), 0)) AS `balance`
    FROM `rent_invoices` i
    INNER JOIN `leases` l ON l.`id` = i.`lease_id`
    LEFT JOIN (
        SELECT `invoice_id`, SUM(`amount`) AS `paid_amount`
        FROM `rent_payment_allocations`
        GROUP BY `invoice_id`
    ) allocations ON allocations.`invoice_id` = i.`id`
    GROUP BY l.`tenant_id`
) ledger ON ledger.`tenant_id` = t.`id`
SET t.`balance` = ledger.`balance`;

ALTER TABLE `rent_payment_allocations`
    ADD CONSTRAINT `rent_payment_allocations_payment_id_fkey`
        FOREIGN KEY (`payment_id`) REFERENCES `rent_payments` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `rent_payment_allocations_invoice_id_fkey`
        FOREIGN KEY (`invoice_id`) REFERENCES `rent_invoices` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE `orders` MODIFY `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    MODIFY `paymentMethod` VARCHAR(191) NULL DEFAULT 'cod';

-- AlterTable
ALTER TABLE `users` MODIFY `role` VARCHAR(191) NOT NULL DEFAULT 'customer';

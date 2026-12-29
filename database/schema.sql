CREATE TABLE IF NOT EXISTS suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- checking whether supplier name is unique
    CONSTRAINT uq_suppliers_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('manager', 'staff', 'supplier') NOT NULL,
    supplier_id INT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- checking whether email is unique
    CONSTRAINT uq_users_email UNIQUE (email),

    -- checking whether the supplier exists in the suppliers table
    CONSTRAINT fk_users_supplier
        FOREIGN KEY (supplier_id)
        REFERENCES suppliers(id),
    
    -- confirming that supplier users have a supplier id, and that others don't
    CONSTRAINT chk_users_role_supplier
        CHECK (
            (role = 'supplier' AND supplier_id IS NOT NULL)
            OR (role <> 'supplier' AND supplier_id IS NULL)
        )
);
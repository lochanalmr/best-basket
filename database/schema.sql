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


CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    category VARCHAR(100),
    active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_products_name_unit UNIQUE (name, unit)
);


CREATE TABLE IF NOT EXISTS purchase_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    created_by INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    needed_by DATE NOT NULL,

    status ENUM(
        'draft',
        'open',
        'closed',
        'ordered',
        'cancelled'
    ) NOT NULL DEFAULT 'draft',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_requests_user
        FOREIGN KEY (created_by)
        REFERENCES users(id)
);


CREATE TABLE IF NOT EXISTS request_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,

    CONSTRAINT fk_request_items_request
        FOREIGN KEY (request_id)
        REFERENCES purchase_requests(id),

    CONSTRAINT fk_request_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(id),

    CONSTRAINT uq_request_product
        UNIQUE (request_id, product_id),

    CONSTRAINT chk_request_quantity
        CHECK (quantity > 0)
);


CREATE TABLE IF NOT EXISTS request_suppliers (
    request_id INT NOT NULL,
    supplier_id INT NOT NULL,

    PRIMARY KEY (request_id, supplier_id),

    CONSTRAINT fk_request_suppliers_request
        FOREIGN KEY (request_id)
        REFERENCES purchase_requests(id),

    CONSTRAINT fk_request_suppliers_supplier
        FOREIGN KEY (supplier_id)
        REFERENCES suppliers(id)
);


CREATE TABLE IF NOT EXISTS plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,

    items_cost DECIMAL(12,2) NOT NULL,
    delivery_cost DECIMAL(12,2) NOT NULL,
    total_cost DECIMAL(12,2) NOT NULL,

    greedy_total DECIMAL(12,2),
    single_supplier_total DECIMAL(12,2),

    status ENUM('proposed', 'approved', 'rejected')
        NOT NULL DEFAULT 'proposed',

    created_by INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    approved_by INT NULL,
    approved_at TIMESTAMP NULL,

    CONSTRAINT fk_plans_request
        FOREIGN KEY (request_id)
        REFERENCES purchase_requests(id),

    CONSTRAINT fk_plans_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(id),

    CONSTRAINT fk_plans_approved_by
        FOREIGN KEY (approved_by)
        REFERENCES users(id)
);


CREATE TABLE IF NOT EXISTS plan_items (
    plan_id INT NOT NULL,
    request_item_id INT NOT NULL,
    quotation_item_id INT NOT NULL,

    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,

    PRIMARY KEY (plan_id, request_item_id),

    CONSTRAINT fk_plan_items_plan
        FOREIGN KEY (plan_id)
        REFERENCES plans(id),

    CONSTRAINT fk_plan_items_request_item
        FOREIGN KEY (request_item_id)
        REFERENCES request_items(id),

    CONSTRAINT chk_plan_items_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_plan_items_unit_price
        CHECK (unit_price >= 0)
);


CREATE TABLE IF NOT EXISTS purchase_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,

    plan_id INT NOT NULL,
    supplier_id INT NOT NULL,

    items_total DECIMAL(12,2) NOT NULL,
    delivery_fee DECIMAL(12,2) NOT NULL,
    total DECIMAL(12,2) NOT NULL,

    status ENUM('issued', 'received', 'cancelled')
        NOT NULL DEFAULT 'issued',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_purchase_orders_plan
        FOREIGN KEY (plan_id)
        REFERENCES plans(id),

    CONSTRAINT fk_purchase_orders_supplier
        FOREIGN KEY (supplier_id)
        REFERENCES suppliers(id),

    CONSTRAINT uq_purchase_order_plan_supplier
        UNIQUE (plan_id, supplier_id),

    CONSTRAINT chk_purchase_order_amounts
        CHECK (
            items_total >= 0
            AND delivery_fee >= 0
            AND total >= 0
        )
);


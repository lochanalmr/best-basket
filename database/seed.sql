INSERT INTO suppliers (name, email) VALUES
('Supplier A', 'supplier.a@example.com'),
('Supplier B', 'supplier.b@example.com'),
('Supplier C', 'supplier.c@example.com')
ON DUPLICATE KEY UPDATE email = VALUES(email);


INSERT INTO products (name, unit, category) VALUES
('Rice', 'kg', 'Groceries'),
('Sugar', 'kg', 'Groceries'),
('Milk Powder', 'packet', 'Groceries')
ON DUPLICATE KEY UPDATE category = VALUES(category);


INSERT INTO users (name, email, password_hash, role)
VALUES (
    'Demo Manager',
    'manager.demo@example.com',
    'sample-data-not-for-login',
    'manager'
)
ON DUPLICATE KEY UPDATE name = VALUES(name);


INSERT INTO purchase_requests (created_by, title, needed_by, status)
SELECT
    id,
    'Worked Example - Grocery Purchase',
    '2027-01-15',
    'open'
FROM users
WHERE email = 'manager.demo@example.com'
AND NOT EXISTS (
    SELECT 1
    FROM purchase_requests
    WHERE title = 'Worked Example - Grocery Purchase'
    AND created_by = users.id
);


INSERT INTO request_items (request_id, product_id, quantity)
SELECT
    pr.id,
    p.id,
    1
FROM purchase_requests pr
JOIN products p
    ON p.name IN ('Rice', 'Sugar', 'Milk Powder')
WHERE pr.title = 'Worked Example - Grocery Purchase'
AND NOT EXISTS (
    SELECT 1
    FROM request_items ri
    WHERE ri.request_id = pr.id
    AND ri.product_id = p.id
);


INSERT INTO request_suppliers (request_id, supplier_id)
SELECT
    pr.id,
    s.id
FROM purchase_requests pr
JOIN suppliers s
    ON s.name IN ('Supplier A', 'Supplier B', 'Supplier C')
WHERE pr.title = 'Worked Example - Grocery Purchase'
ON DUPLICATE KEY UPDATE supplier_id = VALUES(supplier_id);
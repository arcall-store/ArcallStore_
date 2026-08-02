-- ARCALL STORE — MySQL schema
-- Run: mysql -u root -p arcall_store < schema.sql

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin_1','admin_2') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  whatsapp_number VARCHAR(20) NOT NULL,
  session_name VARCHAR(100) UNIQUE NOT NULL,
  status ENUM('connected','pairing','waiting','disconnected','expired') DEFAULT 'waiting',
  connected_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bot_owners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bot_id INT NOT NULL,
  slot_number TINYINT NOT NULL CHECK (slot_number BETWEEN 1 AND 7),
  name VARCHAR(100),
  whatsapp_number VARCHAR(20),
  enabled BOOLEAN DEFAULT TRUE,
  UNIQUE KEY unique_bot_slot (bot_id, slot_number),
  UNIQUE KEY unique_bot_number (bot_id, whatsapp_number),
  FOREIGN KEY (bot_id) REFERENCES bots(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pairing_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bot_id INT,
  whatsapp_number VARCHAR(20) NOT NULL,
  status ENUM('connected','pairing','waiting','disconnected','expired') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bot_id) REFERENCES bots(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category ENUM('WhatsApp Bot','Premium Apps','Digital Products','Source Code','Website Services') NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  stock INT DEFAULT 0,
  description TEXT,
  image_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  whatsapp_number VARCHAR(20),
  premium_status ENUM('Regular','Premium') DEFAULT 'Regular',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(30) UNIQUE NOT NULL,
  customer_id INT NOT NULL,
  product_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status ENUM('pending','paid','processing','completed','cancelled') DEFAULT 'pending',
  payment_proof_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(150) NOT NULL,
  body VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT
);

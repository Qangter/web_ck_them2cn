-- Định nghĩa các bảng MySQL, quan hệ giữa chúng và ràng buộc dữ liệu cho tài khoản, kho sách và mượn trả.
-- Lưu hồ sơ, vai trò và mật khẩu đã băm của từng tài khoản.
CREATE TABLE IF NOT EXISTS users (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(32) NOT NULL UNIQUE,
 name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 className VARCHAR(40) NOT NULL DEFAULT '',
 phone VARCHAR(25) NOT NULL DEFAULT '',
 address VARCHAR(220) NOT NULL DEFAULT '',
 role ENUM('reader','librarian') NOT NULL DEFAULT 'reader',
 passHash VARCHAR(180) NOT NULL,
 INDEX (className), INDEX (name)
) ENGINE=InnoDB;
-- Ghi tên từng đợt nạp mẫu để lần khởi tạo sau tránh nạp trùng.
CREATE TABLE IF NOT EXISTS seed_batches (
 name VARCHAR(64) PRIMARY KEY, appliedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
-- Liên kết mã phiên đã băm với tài khoản và thời điểm hết hạn đăng nhập.
CREATE TABLE IF NOT EXISTS sessions (
 tokenHash CHAR(64) PRIMARY KEY, userId INT UNSIGNED NOT NULL,
 expiresAt DATETIME NOT NULL, FOREIGN KEY (userId) REFERENCES users(id), INDEX (expiresAt)
) ENGINE=InnoDB;
-- Mỗi thể loại có một tên duy nhất để phân nhóm đầu sách.
CREATE TABLE IF NOT EXISTS categories (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;
-- Mỗi dòng là một đầu sách. total đếm toàn bộ bản, còn available đếm số bản hiện có thể mượn.
CREATE TABLE IF NOT EXISTS books (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, code VARCHAR(32) NOT NULL UNIQUE,
 title VARCHAR(200) NOT NULL, author VARCHAR(160) NOT NULL, publisher VARCHAR(160) NOT NULL,
 pubYear SMALLINT UNSIGNED NOT NULL, categoryId INT UNSIGNED NOT NULL,
 cover VARCHAR(600) NOT NULL, description VARCHAR(1800) NOT NULL DEFAULT '',
 total INT UNSIGNED NOT NULL DEFAULT 0, available INT UNSIGNED NOT NULL DEFAULT 0,
 FOREIGN KEY (categoryId) REFERENCES categories(id), CHECK (available <= total)
) ENGINE=InnoDB;
-- Ghi số bản, ngày nhập và thủ thư phụ trách mỗi lần nhập sách.
CREATE TABLE IF NOT EXISTS stock_entries (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, bookId INT UNSIGNED NOT NULL,
 quantity INT UNSIGNED NOT NULL, received DATE NOT NULL, staffId INT UNSIGNED NOT NULL,
 FOREIGN KEY (bookId) REFERENCES books(id), FOREIGN KEY (staffId) REFERENCES users(id), CHECK (quantity > 0)
) ENGINE=InnoDB;
-- Một bạn đọc chỉ có thể có một yêu cầu đang chờ cho mỗi đầu sách. Khi duyệt mới tạo phiếu ở bảng loans.
CREATE TABLE IF NOT EXISTS requests (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, readerId INT UNSIGNED NOT NULL,
 bookId INT UNSIGNED NOT NULL, status ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
 requestedAt DATETIME NOT NULL, decidedAt DATETIME, staffId INT UNSIGNED, reason VARCHAR(500),
 pendingBook INT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='pending' THEN bookId ELSE NULL END) STORED,
 UNIQUE KEY one_pending(readerId,pendingBook), INDEX (status,requestedAt),
 FOREIGN KEY (readerId) REFERENCES users(id), FOREIGN KEY (bookId) REFERENCES books(id),
 FOREIGN KEY (staffId) REFERENCES users(id)
) ENGINE=InnoDB;
-- Mỗi yêu cầu đã duyệt có tối đa một phiếu ghi ngày mượn, hạn trả và người nhận trả.
CREATE TABLE IF NOT EXISTS loans (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, requestId INT UNSIGNED NOT NULL UNIQUE,
 borrowed DATE NOT NULL, due DATE NOT NULL, returned DATE, returnStaffId INT UNSIGNED,
 FOREIGN KEY (requestId) REFERENCES requests(id), FOREIGN KEY (returnStaffId) REFERENCES users(id),
 INDEX (borrowed), INDEX (returned,due), CHECK (due >= borrowed)
) ENGINE=InnoDB;

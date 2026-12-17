// Kiểm tra và chuẩn hóa dữ liệu gửi đến API, báo lỗi kèm mã HTTP khi giá trị không hợp lệ.
// Gắn mã HTTP vào lỗi để API trả đúng trạng thái cho người dùng.
class Problem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
// Dừng xử lý và báo lỗi với thông báo đã cho.
function fail(status, message) {
  throw new Problem(status, message);
}
// Bỏ khoảng trắng hai đầu và kiểm tra độ dài, kể cả với trường tùy chọn.
function str(value, label, max, required = true) {
  if (value == null && !required) return "";
  if (typeof value !== "string" || (required && !value.trim()))
    fail(400, "Vui lòng nhập " + label + ".");
  if (value.trim().length > max)
    fail(400, label + " vượt quá " + max + " ký tự.");
  return value.trim();
}
// Chuyển số hoặc chuỗi chữ số thành số nguyên trong khoảng cho phép.
function integer(v, label, min = 1, max = 2147483647) {
  if (
    !["number", "string"].includes(typeof v) ||
    !/^\d+$/.test(String(v)) ||
    !Number.isSafeInteger(+v) ||
    +v < min ||
    +v > max
  )
    fail(400, label + " phải là số nguyên từ " + min + " đến " + max + ".");
  return +v;
}
// Kiểm tra định dạng YYYY-MM-DD và loại các ngày không có thật như 30/02.
function date(v, label) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v))
    fail(400, label + " không hợp lệ.");
  const d = new Date(v + "T00:00:00Z");
  if (
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== v ||
    v < "1000-01-01"
  )
    fail(400, label + " không hợp lệ.");
  return v;
}
// Lấy ngày hiện tại theo giờ Việt Nam để tính ngày mượn và hạn trả.
function today() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}
// Chuyển email sang chữ thường và kiểm tra định dạng.
function email(v) {
  const s = str(v, "email", 190).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
    fail(400, "Địa chỉ email không hợp lệ.");
  return s;
}
// Chuyển mã sang chữ hoa và kiểm tra các ký tự được phép.
function code(v, label = "mã sinh viên") {
  const s = str(v, label, 32).toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9_-]*$/.test(s))
    fail(
      400,
      label + " chỉ gồm chữ không dấu, số, dấu gạch ngang hoặc gạch dưới.",
    );
  return s;
}
// Chấp nhận bìa có sẵn hoặc liên kết HTTPS không chứa thông tin đăng nhập.
function cover(v) {
  const s = str(v, "đường dẫn ảnh bìa", 600);
  if (/^\/covers\/(?:0[1-8]|series\/(?:0[1-9]|1[0-2]))\.webp$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === "https:" && !u.username && !u.password) return u.href;
  } catch {}
  fail(400, "Chọn bìa có sẵn hoặc nhập địa chỉ ảnh HTTPS.");
}
// Kiểm tra giá trị có nằm trong danh sách lựa chọn cho phép.
function allowed(v, choices, label) {
  if (!choices.includes(v)) fail(400, label + " không hợp lệ.");
  return v;
}
module.exports = {
  Problem,
  fail,
  str,
  integer,
  date,
  today,
  email,
  code,
  cover,
  allowed,
};

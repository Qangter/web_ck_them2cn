// Cung cấp hàm gọi API và các thành phần giao diện dùng chung như biểu mẫu, hộp thoại và bảng.
// Tìm phần tử đầu tiên khớp bộ chọn trong trang hoặc vùng được truyền vào.
export const $ = (s, root = document) => root.querySelector(s);
// Đổi ký tự đặc biệt thành mã HTML để trình duyệt hiển thị dữ liệu như văn bản.
export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (s) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        s
      ],
  );
// Lưu nét vẽ SVG của từng biểu tượng theo tên.
const symbols = {
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  chart: "M4 20h17 M7 16v-5 M12 16V6 M17 16V9",
  book: "M3 5q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2z M12 7v14",
  shelf: "M3 4h3v15H3z M9 4h3v15H9z M15 6l3-1 4 13-3 1z",
  search: "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  tick: "M4 12l5 5L20 6",
  close: "M5 5l14 14 M19 5L5 19",
  plus: "M12 4v16 M4 12h16",
  leaf: "M4 19C1 8 9 3 21 3c0 11-5 17-15 15 M3 21 15 9",
  logout: "M9 4H4v16h5 M10 12h11 M17 8l4 4-4 4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 3",
};
// Tạo biểu tượng SVG từ tên đã khai báo.
export const icon = (k) =>
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  symbols[k] +
  '"/></svg>';
// Tính ngày theo giờ Việt Nam, có thể dịch thêm một số ngày để gợi ý hạn trả.
export const today = (offset = 0) =>
  new Date(Date.now() + (offset * 24 + 7) * 3600000).toISOString().slice(0, 10);
// Hiển thị ngày theo thứ tự ngày/tháng/năm hoặc dấu gạch nếu chưa có ngày.
export const formatDate = (s) =>
  s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—";
// Chia sẻ tài khoản hiện tại và danh sách thể loại giữa các màn hình.
export const state = { user: null, cats: [] };
// Các màn hình gọi API qua hàm này. fetch gửi yêu cầu đến /api và đọc JSON mà Express trả về.
export async function api(path, { method = "GET", body, query } = {}) {
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(query || {}))
    if (val != null && val !== "") params.set(key, val);
  // Gửi HTTP đến cùng máy chủ. Bộ lọc nằm trên URL, còn dữ liệu của thao tác ghi nằm trong body dạng JSON.
  const res = await fetch("/api" + path + (params.size ? "?" + params : ""), {
    method,
    headers: method === "GET" ? {} : { "Content-Type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(body || {}),
    cache: "no-store",
  });
  let data;
  try {
    // Đọc nội dung phản hồi HTTP thành dữ liệu JavaScript để màn hình sử dụng.
    data = await res.json();
  } catch {
    throw Error("Không đọc được phản hồi từ máy chủ.");
  }
  // Với mã HTTP báo lỗi, chuyển message và status cho nơi gọi. Khi thành công, trả dữ liệu đã đọc.
  if (!res.ok) {
    const e = Error(data.message || "Thao tác chưa thành công.");
    e.status = res.status;
    throw e;
  }
  return data;
}
// Tạo ô nhập có nhãn, giá trị ban đầu và các điều kiện nhập liệu.
export function field(
  name,
  label,
  value = "",
  type = "text",
  attrs = "required",
  wide = false,
) {
  return (
    '<label class="' +
    (wide ? "wide" : "") +
    '">' +
    esc(label) +
    '<input name="' +
    name +
    '" type="' +
    type +
    '" value="' +
    esc(value) +
    '" ' +
    attrs +
    "></label>"
  );
}
// Tạo các lựa chọn và đánh dấu giá trị đang được chọn.
export const options = (items, chosen) =>
  items
    .map(
      ([value, label]) =>
        '<option value="' +
        esc(value) +
        '" ' +
        (String(value) === String(chosen) ? "selected" : "") +
        ">" +
        esc(label) +
        "</option>",
    )
    .join("");
// Lấy mã và tên thể loại để điền vào danh sách chọn.
export const categoryOptions = (chosen) =>
  options(
    state.cats.map((c) => [c.id, c.name]),
    chosen,
  );
// Tạo bảng từ tiêu đề và các dòng, hoặc hiển thị thông báo khi thiếu dữ liệu.
export const table = (heads, rows, empty = "Chưa có dữ liệu.") =>
  rows.length
    ? '<div class="table-wrap"><table><thead><tr>' +
      heads.map((h) => '<th scope="col">' + esc(h) + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>",
        )
        .join("") +
      "</tbody></table></div>"
    : '<p class="empty">' + esc(empty) + "</p>";
// Tạo nút mang tên thao tác và mã bản ghi cho hàm xử lý cú bấm.
export const btn = (label, act, id = "", style = "") =>
  '<button class="btn ' +
  style +
  '" type="button" data-act="' +
  act +
  '" data-id="' +
  esc(id) +
  '">' +
  esc(label) +
  "</button>";
// Điền tiêu đề, nội dung và mở hộp thoại dùng chung.
export function modal(title, body) {
  $("#dialog-content").innerHTML =
    '<div class="modal-head"><h2 id="modal-title">' +
    esc(title) +
    '</h2><button class="close" data-act="close" type="button" aria-label="Đóng">' +
    icon("close") +
    "</button></div>" +
    body;
  const d = $("#modal");
  d.setAttribute("aria-labelledby", "modal-title");
  if (!d.open) d.showModal();
}
// Đóng hộp thoại hiện tại.
export const close = () => $("#modal").close();
let timer;
// Hiện thông báo trong bốn giây, tính lại thời gian khi có thông báo mới.
export function notify(s) {
  $("#notice").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 4000);
}
export const errorBox = '<div class="error wide" role="alert"></div>';
// Ghép các trường nhập, vùng báo lỗi và nút gửi thành biểu mẫu.
export function formHtml(fields, action) {
  return (
    '<form class="form-grid">' +
    fields +
    errorBox +
    '<div class="actions"><button class="btn primary" type="submit">' +
    esc(action) +
    "</button></div></form>"
  );
}
// Thu thập dữ liệu biểu mẫu và khóa nút gửi trong lúc chờ, tránh gửi hai lần khi bấm liên tiếp.
export function bindForm(form, fn) {
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const b = ev.submitter || form.querySelector('[type="submit"]');
    if (b?.disabled) return;
    if (b) b.disabled = true;
    const error = form.querySelector(".error");
    if (error) error.textContent = "";
    try {
      await fn(Object.fromEntries(new FormData(form)), form);
    } catch (e) {
      if (error) error.textContent = e.message;
      else notify(e.message);
    } finally {
      if (b) b.disabled = false;
    }
  };
}
// Mở biểu mẫu trong hộp thoại và gắn hàm xử lý khi gửi.
export function dialogForm(title, fields, action, fn) {
  modal(title, formHtml(fields, action));
  bindForm($("#modal form"), fn);
}
// Tạo nhãn trạng thái với nội dung và màu tương ứng.
export const pill = (s, cl = "") =>
  '<span class="status ' + cl + '">' + esc(s) + "</span>";
// Hiện số bản còn có thể mượn hoặc nhãn hết sách.
export const available = (b) =>
  b.available
    ? '<span class="status">' +
      icon("tick") +
      "Còn " +
      b.available +
      " bản</span>"
    : pill("Hết sách", "off");
// Chuyển trạng thái yêu cầu mượn thành nhãn tiếng Việt.
export const requestBadge = (s) =>
  ({
    pending: pill("Chờ duyệt", "warn"),
    approved: pill("Đã duyệt"),
    rejected: pill("Từ chối", "off"),
    cancelled: pill("Đã hủy", "neutral"),
  })[s];
// Dựa vào ngày trả và hạn trả để phân biệt phiếu đã trả, quá hạn hoặc đang mượn.
export function loanBadge(l) {
  return l.returned
    ? pill("Đã trả", "neutral")
    : l.due < today()
      ? pill("Quá hạn", "off")
      : pill("Đang mượn");
}
// Hiện ảnh bìa và chèn tên sách, tác giả lên bìa mẫu của bộ chuyên đề.
export function bookCover(book, eager = false) {
  const img = '<img alt="" loading="' + (eager ? "eager" : "lazy") + '" src="' + esc(book.cover) + '">';
  if (!book.cover.startsWith("/covers/series/")) return img;
  return '<span class="series-cover">' + img + '<span class="cover-type"><strong>' +
    esc(book.title) + '</strong><small>' + esc(book.author) + '</small></span></span>';
}
// Hiện khoảng kết quả và nút chuyển trang khi danh sách có nhiều trang.
export function pager(data) {
  if (data.pages < 2) return "";
  const buttons = (label, target, disabled, glyph) => '<button class="btn" type="button" data-page="' + target +
    '" aria-label="' + label + '"' + (disabled ? " disabled" : "") + '>' + icon(glyph) + '</button>';
  const start = (data.page - 1) * data.limit + 1;
  return '<div class="pager"><span>' + start + '–' + Math.min(data.total, start + data.limit - 1) +
    ' trong ' + data.total + '</span><div>' +
    buttons("Trang trước", data.page - 1, data.page === 1, "left") +
    '<b>Trang ' + data.page + ' / ' + data.pages + '</b>' +
    buttons("Trang sau", data.page + 1, data.page === data.pages, "right") + '</div></div>';
}

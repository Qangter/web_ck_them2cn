// Khởi động website bằng npm start, phục vụ giao diện và API từ cùng một máy chủ Express.
const express = require("express");
const path = require("node:path");
const api = require("./backend/src/server");

const site = express();
site.disable("x-powered-by");
// Chuyển yêu cầu đến các route Express trước khi tìm file giao diện trong thư mục frontend.
site.use(api);
site.use(express.static(path.join(__dirname, "frontend")));
// Kiểm tra kết nối cơ sở dữ liệu trước khi mở cổng cho website.
api.listenWithDatabase(site);

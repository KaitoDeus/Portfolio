# Portfolio — Võ Anh Khải

Trang portfolio cá nhân của Võ Anh Khải (Kaito), giới thiệu các dự án phần mềm, game, kỹ năng và hành trình nghề nghiệp. Giao diện theo phong cách arcade tối giản, có terminal tương tác, trợ lý AI và bộ đếm lượt truy cập tôn trọng quyền riêng tư.

Trang web: [kaitodeus.vercel.app](https://kaitodeus.vercel.app/)

---

## Tổng quan

Dự án kết hợp nguyên tắc Clean Architecture với các chuẩn web hiện đại để cho trải nghiệm mượt, nhanh và dễ truy cập trên máy tính lẫn điện thoại. Mã nguồn dùng TypeScript ở chế độ nghiêm ngặt, tối ưu tải tài nguyên và tương thích môi trường serverless.

---

## Tính năng chính

### Điều hướng ngang 3D
Cảnh WebGL tự viết bằng Three.js (`ThreeTransitionCanvas.tsx`) nằm sau sân khấu CSS 3D. Người dùng chuyển giữa năm mục `Home`, `About`, `Skills`, `Projects`, `Contact` bằng cuộn chuột, phím mũi tên, vuốt cảm ứng hoặc thanh điều khiển ở dưới.

### Màn hình mở đầu, con trỏ tùy biến và hero động
- **Intro quỹ đạo bokeh (`IntroPreloader.tsx`)**: lớp phủ mở đầu có vòng quỹ đạo SVG quanh chữ `K`, có thể bỏ qua bằng cách nhấn hoặc phím `Esc`.
- **Con trỏ biến hình (`CustomCursor.tsx`)**: chỉ hiện trên máy tính, dùng Framer Motion với `mix-blend-mode: difference`, vẫn giữ con trỏ gốc của hệ điều hành.
- **Hero động (`HomePage.tsx`)**: dòng chữ `Software Developer` gõ liên tục cùng các số liệu thống kê chạy số.

### Bố cục từng mục
- **Home**: hero, số liệu thống kê và bộ đếm lượt truy cập.
- **About**: hồ sơ dạng bento, dòng thời gian `Work` / `Edu`, xem ảnh chứng chỉ phóng to.
- **Skills**: terminal mô phỏng và bảng biểu tượng công nghệ lấy từ Devicon.
- **Projects**: 12 dự án (bao gồm `BikeMatch - Traffic Puzzle`, `JoyChick 95`, `NET-Tutos`, Unity 2D/3D, Web Full-Stack, Mobile, AI), phân trang 3 dự án mỗi slide.
- **Contact**: biểu mẫu liên hệ, nút `CV` mở tệp PDF ở thẻ mới và trợ lý AI hỏi đáp.
- **Chế độ Zen**: nút ẩn hoặc hiện toàn bộ lớp giao diện và điều hướng.
- **Trang lỗi**: giao diện thống nhất cho `/403`, `/404` và `/500`.

### Trợ lý AI
Khung chat dùng Google Gemini qua Route Handler phía máy chủ, có cơ chế chuyển sang mô hình dự phòng khi lỗi. Trợ lý được cung cấp dữ liệu hồ sơ và dự án để trả lời về kỹ năng, kinh nghiệm và các dự án.

### Đếm lượt truy cập
Bộ đếm lượt truy cập duy nhất dựa trên IP đã băm, chống đếm lặp trong 24 giờ. Khi có Upstash Redis thì lưu trên đám mây, nếu không sẽ lưu tệp JSON cục bộ.

### Đồ họa và chuyển động
- Chế độ sáng và tối, trạng thái giữ lại giữa các lần truy cập.
- Shader bokeh Gaussian mềm bằng Three.js (`580` hạt, 3 lớp độ sâu), tôn trọng `prefers-reduced-motion`.
- Chuyển động bằng Framer Motion, phông chữ Montserrat qua `next/font`.

---

## Kiến trúc

Mã nguồn theo Clean Architecture, tách biệt logic nghiệp vụ, dữ liệu và giao diện:

| Thư mục | Vai trò |
|---|---|
| `src/core/` | Mô hình nghiệp vụ, dữ liệu tĩnh (`portfolioData.json`), dịch vụ |
| `src/shared/` | Hook dùng chung, tiện ích, thư viện (`analytics.ts`, `devicon.ts`) |
| `src/components/` | Thành phần giao diện: `ui`, `layout`, `common` |
| `src/sections/` | Các mục chính: Home, About, Skills, Projects, Contact |
| `src/app/` | Next.js App Router: layout, trang, Route Handlers (`/api/chat`, `/api/analytics/views`) |
| `src/middleware.ts` | Gán cookie định danh khách truy cập cho các trang công khai |
| `.agents/skills/` | Bộ skill cho AI agent (impeccable, mattpocock/skills) |
| `.claude/` | Tài liệu kiến trúc và bộ nhớ dự án cho AI |

---

## Công nghệ

| Hạng mục | Công nghệ |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack), React 19 |
| Ngôn ngữ | TypeScript (strict) |
| Giao diện | Tailwind CSS 4, Radix UI, Lucide Icons, React Icons |
| Đồ họa và chuyển động | Three.js, Framer Motion |
| AI | Google Gemini API |
| Dữ liệu | Upstash Redis (REST), JSON |
| CI/CD | GitHub Actions, Dependabot, Claude Code Action |

---

## Bắt đầu nhanh

Yêu cầu: Node.js 20 trở lên và npm.

```bash
git clone https://github.com/KaitoDeus/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Mở `http://localhost:3000`.

### Biến môi trường

Tạo tệp `.env` ở thư mục gốc (không commit tệp này):

| Biến | Mục đích | Bắt buộc |
|---|---|---|
| `GEMINI_API_KEY` | Khóa Google Gemini cho trợ lý AI | Có, nếu dùng chat |
| `UPSTASH_REDIS_REST_URL` | Địa chỉ Upstash Redis | Không, mặc định lưu JSON cục bộ |
| `UPSTASH_REDIS_REST_TOKEN` | Mã truy cập Upstash Redis | Không, đi kèm biến trên |
| `NEXT_PUBLIC_SITE_URL` | Địa chỉ gốc của trang, dùng cho sitemap và robots | Không |

### Lệnh thường dùng

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy máy chủ phát triển (Turbopack) |
| `npm run dev:webpack` | Chạy máy chủ phát triển bằng webpack |
| `npm run lint` | Kiểm tra ESLint |
| `npx tsc --noEmit` | Kiểm tra kiểu TypeScript |
| `npm run build` | Build bản production |
| `npm run start` | Chạy bản production sau khi build |

---

## Tự động hóa

| Thành phần | Mô tả |
|---|---|
| `ci.yml` | Chạy lint và build cho mỗi lần đẩy và mỗi Pull Request |
| `dependabot.yml` | `dependabot[bot]` mở Pull Request cập nhật thư viện hằng tuần |
| `claude.yml` | Nhắc `@claude` trong issue hoặc Pull Request để Claude phân tích và đề xuất bản sửa |
| `auto-pr.yml` | Tự mở Pull Request khi đẩy nhánh mới lên |
| `auto-issue.yml` | Tự mở issue khi CI thất bại trên `main` và đóng lại khi CI xanh |

Cần thêm secret `ANTHROPIC_API_KEY` cho `claude.yml`, và bật "Allow GitHub Actions to create and approve pull requests" để `auto-pr.yml` hoạt động. Xem chi tiết trong [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Đóng góp

Hướng dẫn đóng góp nằm trong [CONTRIBUTING.md](CONTRIBUTING.md). Lịch sử thay đổi nằm trong [CHANGELOG.md](CHANGELOG.md).

---

## Tác giả

**Võ Anh Khải (Kaitodeus)**
- Chuyên môn: Software & Game Developer
- GitHub: [github.com/KaitoDeus](https://github.com/KaitoDeus)
- TikTok: [@kaitodeus](https://www.tiktok.com/@kaitodeus)

---

## Bản quyền & Giấy phép

**Copyright © 2026 Võ Anh Khải (Kaitodeus). All Rights Reserved.**

Đây là **phần mềm độc quyền** thuộc bản quyền của **Kaitodeus**. Mã nguồn dự án này được công khai **chỉ dùng để tham khảo**; nghiêm cấm mọi hành vi chỉnh sửa, sao chép, phân phối lại, tạo sản phẩm phái sinh hoặc sử dụng vào mục đích thương mại khi chưa có sự đồng ý bằng văn bản của tác giả.

Xem chi tiết điều khoản tại tệp [LICENSE](LICENSE).

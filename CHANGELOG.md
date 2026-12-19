# Nhật ký thay đổi (Changelog)

Mọi thay đổi đáng chú ý của dự án được ghi nhận tại đây theo định dạng [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/) và quy ước [Conventional Commits](https://www.conventionalcommits.org/).

---

## [Chưa phát hành] — 2026-12-20

### Thêm mới
- Bổ sung dự án **`BikeMatch - Traffic Puzzle`** (`TypeScript`, `Canvas 2D`, `Three.js`, `Supabase`, `BFS Solver`) kèm ảnh thumbnail gameplay trực tiếp, liên kết bản chơi thử Vercel và mã nguồn GitHub (`KaitoDeus/BikeMatch-TrafficPuzzle`).
- Thêm liên kết **TikTok** (`https://www.tiktok.com/@kaitodeus`) vào khu vực mạng xã hội (`ContactPage`, `Footer`), ngữ cảnh trợ lý AI và phần đầu CV 1 trang.

### Thay đổi
- Thiết kế lại màn hình mở đầu [IntroPreloader.tsx](src/components/layout/IntroPreloader.tsx): bổ sung chữ ký SVG **`Kaito`** vẽ theo từng nét bút, vòng tròn lõi hiển thị phần trăm loading realtime (`0%` → `100%`), sóng lan tỏa hữu cơ, vòng cung tiến độ xoay ngoài và trạng thái **`Ready to Hire`** (khắc phục lỗi Hydration Mismatch SSR/Client cho `useReducedMotion` bằng `useSyncExternalStore`).
- Cập nhật đường dẫn repo dự án **AIPSO** (FPT Software) sang [`Congtai308/AI-Driven_Project-Scaffolding_HKDN`](https://github.com/Congtai308/AI-Driven_Project-Scaffolding_HKDN) trên Website, trợ lý AI, tài liệu `.claude/` và CV 1 trang (`public/Vo_Anh_Khai_CV.pdf`).

---

## [Chưa phát hành] — 2026-12-09

### Thêm mới
- Tải 32 skills từ [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) (`Apache-2.0`) và [`mattpocock/skills`](https://github.com/mattpocock/skills) (`MIT`) vào `.agents/skills/`.
- Tạo bộ quy trình GitHub Automation:
  - `.github/workflows/claude.yml` (`@claude` qua `anthropics/claude-code-action@v1`)
  - `.github/workflows/auto-pr.yml` (tự động mở Pull Request khi đẩy nhánh mới)
  - `.github/workflows/auto-issue.yml` (tự mở/đóng issue khi CI trên `main` thất bại hoặc xanh trở lại)
  - `.github/dependabot.yml` (tự động mở PR cập nhật `npm` và `github-actions` hằng tuần)
  - `.github/pull_request_template.md` và `.github/ISSUE_TEMPLATE/` (`bug_report.yml`, `feature_request.yml`, `config.yml`).
- Tạo `CONTRIBUTING.md`, `CHANGELOG.md` và viết lại `README.md` bằng tiếng Việt.

### Thay đổi
- Tinh chỉnh giao diện 5 trang (`/`, `/about`, `/skills`, `/projects`, `/contact`) theo tiêu chuẩn `impeccable` và `unslop`: bỏ lớp nền mờ `blur-3xl` thừa, bỏ chấm nhấp nháy tĩnh tại `/skills`, dịu hóa nhãn thống kê ở `/`, và đồng bộ độ mờ/bóng card AI Chat ở `/contact`.
- Giữ lại `src/middleware.ts` gọn nhẹ chỉ để gán cookie `kaito_visitor_id` phục vụ đếm lượt truy cập công khai kết hợp Upstash Redis (`/api/analytics/views`).

### Đã gỡ bỏ
- Xóa toàn bộ phần Admin CMS và xác thực thừa (`src/app/admin/`, `src/app/api/admin/`, `src/app/api/auth/`, `src/shared/lib/auth.ts`, cùng các nhánh kiểm tra `/admin` trong layout/robots/error page).

---

## Các mốc cập nhật theo lịch sử Git

### Tháng 12/2026 (CV & Trải nghiệm Portfolio)
- Cập nhật CV chuẩn **1 trang A4** (`Vo_Anh_Khai_CV.docx` & `public/Vo_Anh_Khai_CV.pdf`) với avatar tròn căn giữa khối, thông tin & số liệu kiểm chứng từ từng repo GitHub (`AIPSO`, `TELI Viettel`, `JoyChick 95`, `NET-Tutos`, `HabitFlow`, `Vietnam B2 Driving Simulator`, `NeoShop`).
- Thêm nút mở trực tiếp `CV` PDF cạnh nút Email ở `/contact`.
- Ra mắt màn hình mở đầu orbital bokeh (`IntroPreloader`), con trỏ biến hình `mix-blend-mode: difference` (`CustomCursor`), và chữ gõ `Software Developer` + số liệu chạy động ở trang chủ.
- Bổ sung dự án `NET-Tutos` và `JoyChick 95`, gỡ badge `In Progress` khỏi ảnh thumbnail dự án.

### Tháng 11/2026 (Không gian 3D & Next.js Production)
- Thêm điều hướng ngang 3D (`ThreeTransitionCanvas.tsx` với 580 hạt bokeh shader WebGL + lưới phối cảnh) kết hợp bố cục landscape 5 trang và nút chế độ Zen (ẩn/hiện toàn bộ UI).
- Phân trang 3 dự án mỗi slide ở `/projects`; thêm `HEART of CLASSY`, `TELI Viettel`, `Photo-Palette`, `VinFast EV Platform` và các trang lỗi `/403`, `/404`, `/500`.
- Tích hợp Upstash Redis đếm lượt truy cập duy nhất 24 giờ qua IP hash, Google Gemini với fallback cascade, SEO (`sitemap.xml`, `robots.txt`, JSON-LD, PWA manifest).

### Tháng 08 – 10/2026 (Chuyển đổi Next.js 15 App Router)
- Di chuyển toàn bộ ứng dụng từ Vite + React SPA sang **Next.js 15 (App Router)** để bảo vệ `GEMINI_API_KEY` phía server và tối ưu SEO.
- Tích hợp thư viện Devicon, chế độ Sáng/Tối đồng bộ `localStorage`, đồng bộ hồ sơ LinkedIn và 5 dự án nổi bật.

### Tháng 12/2025 – 07/2026 (Khởi tạo & Kiến trúc lõi)
- Khởi tạo dự án (`2025-12-23`), tách kiến trúc Clean Architecture (`core`, `shared`, `components`, `sections`), hoàn thiện 5 trang (`Home`, `About`, `Skills`, `Projects`, `Contact`), terminal tương tác và trợ lý chat AI.

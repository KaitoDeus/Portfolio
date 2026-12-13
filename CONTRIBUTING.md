# Hướng dẫn đóng góp

Cảm ơn bạn đã quan tâm đến dự án. Tài liệu này mô tả cách đóng góp và cách các tác nhân tự động (AI và bot) tham gia vào quy trình.

## Quy trình cơ bản

1. Mở issue hoặc nhận một issue có sẵn để thảo luận trước khi sửa lớn.
2. Fork repo, hoặc tạo nhánh mới từ `main`.
3. Cài đặt và chạy thử:
   ```bash
   npm ci
   npm run dev
   ```
4. Thực hiện thay đổi, commit theo quy ước bên dưới.
5. Chạy đủ ba lệnh kiểm tra:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
6. Đẩy nhánh lên. Pull Request sẽ được mở tự động (xem phần Tự động hóa), hoặc bạn tự mở.

## Đặt tên nhánh

| Tiền tố | Dùng cho |
|---|---|
| `feat/` | Tính năng mới |
| `fix/` | Sửa lỗi |
| `style/` | Giao diện, không đổi logic |
| `refactor/` | Tái cấu trúc |
| `docs/` | Tài liệu |
| `chore/` | Việc vặt, cấu hình |
| `claude/` | Nhánh do Claude tạo |

## Quy ước commit

Dùng [Conventional Commits](https://www.conventionalcommits.org/):

```
<loại>(<phạm vi>): <mô tả ngắn, viết thường>
```

Ví dụ: `feat(projects): thêm dự án NET-Tutos`, `fix(contact): sửa nút CV không mở thẻ mới`.

Các loại: `feat`, `fix`, `style`, `refactor`, `perf`, `docs`, `chore`, `build`, `ci`.

## Quy ước mã nguồn

- TypeScript ở chế độ strict, không dùng `any`.
- Dùng token màu ngữ nghĩa của Tailwind (`bg-background`, `text-foreground`, `bg-card`, `border-border`).
- Giữ cấu trúc Clean Architecture: `core` (nghiệp vụ, dữ liệu), `shared` (tiện ích), `components` (giao diện tái sử dụng), `sections` (các mục chính), `app` (routing).
- Không đặt thư mục `src/pages`, vì xung đột với App Router. Các mục chính nằm trong `src/sections`.
- Không commit `.env`, khóa API hay mã Redis.
- Không đưa hiệu ứng trang trí thừa: không phát sáng, không gradient chữ, không chấm nhấp nháy cho nhãn tĩnh. Tham khảo các skill `impeccable` trong `.agents/skills/`.
- Tôn trọng `prefers-reduced-motion` cho hiệu ứng nặng.

## Dữ liệu và CV

- Nội dung hồ sơ, dự án và chứng chỉ nằm trong `src/core/data/portfolioData.json`. Đây là nguồn dữ liệu duy nhất cho trang web và trợ lý AI.
- Khi đổi thông tin ứng viên, đồng bộ với CV: `Vo_Anh_Khai_CV.docx` và `public/Vo_Anh_Khai_CV.pdf`. CV dài đúng 1 trang A4.
- Số liệu trong CV và dự án phải có thật và kiểm chứng được từ repo hoặc nguồn gốc. Không thêm số liệu phỏng đoán.

## Tự động hóa và tác nhân AI

Dự án dùng các tác nhân tự động để giảm việc thủ công. Trang Contributors của GitHub chỉ hiện một tài khoản khi tài khoản đó thực sự là tác giả của commit, vì vậy các bot dưới đây xuất hiện khi chúng tạo commit thật.

| Tác nhân | Vai trò | Cách kích hoạt |
|---|---|---|
| `dependabot[bot]` | Mở Pull Request cập nhật thư viện npm và GitHub Actions hằng tuần | Tự động theo `.github/dependabot.yml` |
| `github-actions[bot]` | Chạy CI, tự mở Pull Request cho nhánh mới, tự mở và đóng issue khi CI lỗi | Tự động theo `.github/workflows/` |
| Claude (`claude[bot]`) | Phân tích issue, đề xuất bản sửa, tạo commit trên nhánh `claude/*` | Nhắc `@claude` trong issue hoặc Pull Request |

### Thiết lập một lần cho chủ repo

1. Thêm secret `ANTHROPIC_API_KEY` tại **Settings > Secrets and variables > Actions**.
2. Cài GitHub App của Claude cho repo (chạy `/install-github-app` trong Claude Code, hoặc cài tại trang Claude GitHub App).
3. Bật **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests** để `auto-pr.yml` mở được Pull Request.
4. Thêm secret `GEMINI_API_KEY` để bước build trong CI chạy được.
5. Bật Dependabot tại **Settings > Code security**.

### Ghi nhận Claude khi làm việc cục bộ

Khi Claude (hoặc AI khác) thực sự viết hoặc sửa mã trong commit của bạn, ghi nhận bằng dòng cuối thông điệp commit:

```
Co-authored-by: Claude <noreply@anthropic.com>
```

Chỉ thêm dòng này khi AI thực sự đóng góp vào commit đó.

## Báo lỗi và đề xuất

Dùng các mẫu issue có sẵn: **Báo lỗi** hoặc **Đề xuất tính năng**. Mô tả rõ các bước tái hiện, trình duyệt và trang bị ảnh hưởng.

## Pull Request

- Một Pull Request nên làm một việc.
- Điền đủ mẫu Pull Request, kèm ảnh chụp màn hình nếu đổi giao diện.
- CI phải xanh trước khi gộp.
- Dùng `Closes #<số>` để liên kết issue.

## Bản quyền

Dự án thuộc bản quyền độc quyền của **Võ Anh Khải (Kaitodeus)** (**All Rights Reserved**), chỉ công khai để tham khảo và xem mã nguồn. Mọi đóng góp hoặc sử dụng lại mã nguồn phải tuân theo điều khoản trong tệp [LICENSE](LICENSE).

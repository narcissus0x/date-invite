# Date Invite 💌

Web vui cho cặp đôi: hỏi "Will you go on a date with me?", nút **No** chạy trốn khi đưa chuột tới, rồi chọn ngày/giờ/đồ ăn và gửi nhắc qua email + SMS.

## Chạy nhanh (chỉ giao diện)

Mở file `index.html` trực tiếp trong trình duyệt — mọi bước UI đều chạy, trừ gửi thông báo.

## Chạy đầy đủ (có email/SMS)

```bash
cd date-invite
pip install -r requirements.txt
copy .env.example .env   # Windows — rồi sửa .env
python server.py
```

Mở http://localhost:5000

## Flow

1. **Hỏi hẹn hò** — chỉ click được Yes (No chạy đi chỗ khác)
2. **Chọn ngày & giờ** — lịch + Morning/Afternoon/Evening/Late Night
3. **Chọn đồ ăn** — chọn nhiều món
4. **Nhắc nhở** — nhập email/phone (có thể bỏ qua)
5. **Xác nhận** — xem plan + Copy Details

## Cấu hình thông báo

| Dịch vụ | Biến môi trường |
|---------|-----------------|
| Email | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` |
| SMS | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` |

Gmail: bật 2FA → tạo [App Password](https://myaccount.google.com/apppasswords).

Twilio: đăng ký free trial, lấy số điện thoại sandbox để test SMS.

---

## Deploy lên GitHub Pages (gửi link cho bạn)

Chỉ cần 3 file web: `index.html`, `style.css`, `app.js`. Bước email/SMS bấm **Skip for now** là được.

### Bước 1 — Tạo repo trên GitHub

1. Vào [github.com/new](https://github.com/new)
2. Đặt tên repo, ví dụ `date-invite`
3. Chọn **Public** → **Create repository**

### Bước 2 — Đẩy code lên

Trong PowerShell, chạy từ folder `date-invite`:

```powershell
cd c:\Users\douyk\Desktop\autogc\date-invite
git init
git add index.html style.css app.js .nojekyll README.md
git commit -m "Date invite site"
git branch -M main
git remote add origin https://github.com/TEN-GITHUB/date-invite.git
git push -u origin main
```

Thay `TEN-GITHUB` bằng username GitHub của bạn.

### Bước 3 — Bật GitHub Pages

1. Vào repo trên GitHub → **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: `main` / folder **`/ (root)`**
4. **Save**

Đợi ~1 phút, link sẽ là:

`https://TEN-GITHUB.github.io/date-invite/`

Copy link đó gửi bạn là xong.

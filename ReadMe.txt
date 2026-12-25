# Đồng Hồ Đếm Giờ – StopWatch Flask

Ứng dụng web đồng hồ bấm giờ và đếm ngược, được xây dựng bằng HTML, CSS, JavaScript và Python Flask. Người dùng có thể sử dụng đồng hồ mà không cần đăng nhập. Tài khoản được cấp bởi người quản lý để lưu các mốc thời gian cá nhân.

## 1. Sử dụng trực tuyến

Website: [https://khoa1503.pythonanywhere.com/](https://khoa1503.pythonanywhere.com/)

- Khách vãng lai: sử dụng đồng hồ, tạo và xóa tối đa 5 profile trong lần mở trang hiện tại. Các profile tạm thời mất khi tải lại trang.
- Người có tài khoản: đăng nhập để lưu tối đa 5 profile, sử dụng lại sau khi tải lại trang hoặc đăng nhập lần sau.
- Website không hỗ trợ đăng ký công khai. Tài khoản trực tuyến do người quản lý server cấp.

Không cần cài Python hoặc tải mã nguồn nếu chỉ sử dụng website trực tuyến.

## 2. Chức năng chính

- Stopwatch (đếm thời gian) và Countdown (đếm ngược).
- Bắt đầu, tạm dừng, tiếp tục và làm mới đồng hồ.
- Nhập thời gian bằng bàn phím, bàn phím số trên giao diện hoặc chỉnh trực tiếp giờ, phút, giây.
- Các mốc thời gian cài sẵn và tối đa 5 profile cá nhân.
- Cảnh báo khi thời gian sắp hết và thông báo, âm thanh khi kết thúc.
- Cập nhật thời gian trên tiêu đề tab trình duyệt.
- Đăng nhập, đăng xuất và lưu profile theo từng tài khoản.
- Mật khẩu được lưu dưới dạng hash; các yêu cầu thay đổi dữ liệu được bảo vệ bằng CSRF.

### Phím tắt

| Phím | Chức năng |
| --- | --- |
| 0–9 | Nhập thời gian khi Countdown chưa chạy |
| Backspace | Xóa một chữ số khi nhập thời gian |
| Delete | Làm mới thời gian khi Countdown chưa chạy |
| Enter | Bắt đầu hoặc tiếp tục Countdown; không làm thay đổi thời gian khi đang chạy |
| Space | Bắt đầu hoặc tạm dừng |
| Enter / Escape | Đóng popup thông báo đồng hồ |
| Escape | Đóng popup đăng nhập |

Phím tắt đồng hồ không can thiệp khi người dùng nhập thông tin đăng nhập. Khi sửa trực tiếp ô thời gian, các phím nhập liệu hoạt động theo ô đang được chỉnh sửa.

## 3. Công nghệ sử dụng

- Frontend: HTML, CSS, JavaScript.
- Backend: Python 3.12, Flask.
- Dữ liệu: file văn bản theo định dạng JSON/JSON Lines.
- Bảo mật: Flask-WTF, Werkzeug, python-dotenv, FileLock.
- Triển khai trực tuyến: PythonAnywhere.

## 4. Tải mã nguồn và chạy trên máy cá nhân

### Yêu cầu

- Python 3.12 hoặc phiên bản phù hợp với `requirements.txt`.
- Git (nếu tải bằng lệnh clone).
- Terminal hoặc VS Code.

### Bước 1: Tải source

```bash
git clone https://github.com/Khoa15032004/StopWatch-Flask.git
cd StopWatch-Flask
```

Ngoài ra, có thể chọn **Code → Download ZIP** trên GitHub, giải nén và mở thư mục dự án trong VS Code.

Nếu repository ở chế độ Private, cần được chủ repository cấp quyền truy cập GitHub. Nếu repository được đặt tên khác, sử dụng URL clone thực tế.

### Bước 2: Tạo môi trường ảo và cài thư viện

**Windows (PowerShell):**

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

**macOS/Linux:**

```bash
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Các lệnh dưới đây sử dụng Python trong môi trường ảo, không yêu cầu kích hoạt môi trường trước.

### Bước 3: Tạo file .env

Chạy lệnh tương ứng trong thư mục chứa `app.py`.

**Windows:**

```powershell
.\.venv\Scripts\python.exe -c "import secrets; open('.env', 'x', encoding='utf-8').write('SECRET_KEY=' + secrets.token_hex(32) + '\n')"
```

**macOS/Linux:**

```bash
.venv/bin/python -c "import secrets; open('.env', 'x', encoding='utf-8').write('SECRET_KEY=' + secrets.token_hex(32) + '\n')"
```

Chỉ chạy một lần khi chưa có file `.env`. Nếu file đã tồn tại và hợp lệ, giữ nguyên để không làm mất hiệu lực các phiên đăng nhập hiện có.

Không chia sẻ hoặc commit file `.env` lên GitHub.

### Bước 4: Chạy ứng dụng

**Windows:**

```powershell
.\.venv\Scripts\python.exe app.py
```

**macOS/Linux:**

```bash
.venv/bin/python app.py
```

Mở trình duyệt tại: [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

Giữ terminal chạy trong quá trình sử dụng. Nhấn Ctrl+C để dừng server cục bộ.

Thư mục `data/` và các file lưu dữ liệu được tự động tạo khi ứng dụng khởi động nếu chưa có.

## 5. Tạo tài khoản trên máy cá nhân

Chức năng đăng ký công khai đã được tắt. Người sở hữu bản source cục bộ có thể tạo tài khoản thông qua script `create_user.py`.

Mở một terminal khác trong thư mục StopWatch-Flask và chạy:

**Windows:**

```powershell
.\.venv\Scripts\python.exe create_user.py
```

**macOS/Linux:**

```bash
.venv/bin/python create_user.py
```

Sau đó:

1. Nhập tên tài khoản (3–30 ký tự; chữ cái Latin, số hoặc dấu gạch dưới). Tên được chuyển thành chữ thường.
2. Nhập mật khẩu từ 12 đến 128 ký tự. Terminal không hiển thị ký tự khi nhập mật khẩu.
3. Nếu tạo thành công, mở website cục bộ và đăng nhập bằng thông tin vừa tạo.

Script kiểm tra tài khoản trùng, băm mật khẩu và ghi vào `data/accounts.txt`. Không nhập mật khẩu trực tiếp vào file dữ liệu.

> **Quan trọng:** Tài khoản tạo trên máy cá nhân chỉ có hiệu lực cho bản Flask chạy trên máy đó. Tài khoản và profile cục bộ không tự đồng bộ lên PythonAnywhere. Để đăng nhập website trực tuyến, cần được người quản lý cấp tài khoản trên server.

## 6. Cấu trúc dự án

```text
StopWatch-Flask/
├── app.py                  # Flask, đăng nhập và API profile
├── create_user.py          # Công cụ cấp tài khoản
├── requirements.txt        # Danh sách thư viện Python
├── README.md
├── .gitignore
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   ├── script.js
│   ├── fonts/
│   ├── images/
│   ├── warning.mp3
│   └── school-bell-ringing-sound-effect.mp3
└── data/                   # Tự tạo khi chạy, không commit
    ├── accounts.txt
    └── presets.txt
```

File `.env` và thư mục `.venv/` được tạo riêng cho từng môi trường.

## 7. Quản lý website trên PythonAnywhere (dành cho người quản lý)

### Cấp tài khoản trực tuyến

Trong Bash console của PythonAnywhere:

```bash
cd ~/StopWatch-Flask
workon stopwatch-env
python create_user.py
```

Nhập tên tài khoản và mật khẩu mới. Tài khoản được lưu trên server và có thể dùng để đăng nhập website trực tuyến. Không cần reload chỉ để đọc tài khoản mới, vì Flask đọc file tài khoản khi đăng nhập.

### Cập nhật mã nguồn

1. Chỉnh sửa và kiểm thử trên máy cá nhân.
2. Upload các file đã thay đổi vào đúng thư mục bằng tab Files.
3. Vào tab Web, nhấn Reload.
4. Tải lại website bằng Ctrl+F5 nếu trình duyệt vẫn dùng CSS/JS cũ.

GitHub chỉ lưu trữ mã nguồn; push lên GitHub không tự triển khai lên PythonAnywhere khi chưa thiết lập quy trình tự động.

Không ghi đè `data/` hoặc `.env` khi cập nhật code. Nên sao lưu dữ liệu server định kỳ.

## 8. Lưu ý

- Không đưa `.env`, `.venv/`, `data/` hoặc các file khóa chứa dữ liệu riêng tư lên GitHub.
- Không sử dụng server phát triển Flask cho môi trường công khai. Bản trực tuyến chạy qua WSGI và HTTPS.
- Nếu quên thông tin tài khoản trực tuyến, liên hệ người quản lý để được hỗ trợ.
- Dự án dùng cơ chế lưu file đơn giản, phù hợp với quy mô demo và sử dụng nhỏ. Khi mở rộng, nên chuyển sang cơ sở dữ liệu và tăng cường giới hạn yêu cầu đăng nhập.


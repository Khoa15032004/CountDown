import os
import re
import json
from pathlib import Path

from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    session,
    jsonify,
    flash
)

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from flask_wtf.csrf import CSRFProtect
from filelock import FileLock
from dotenv import load_dotenv


# ==================================================
# CẤU HÌNH FLASK
# ==================================================

app = Flask(__name__)

load_dotenv(Path(__file__).with_name(".env"))

app.secret_key = os.environ["SECRET_KEY"]

CSRFProtect(app)


# ==================================================
# FILE LƯU TRỮ DỮ LIỆU
# ==================================================

ACCOUNTS_FILE = Path(__file__).parent / "data" / "accounts.txt"
PRESETS_FILE = Path(__file__).parent / "data" / "presets.txt"

ACCOUNTS_FILE.parent.mkdir(exist_ok=True)
ACCOUNTS_FILE.touch(exist_ok=True)

with FileLock(str(PRESETS_FILE) + ".lock"):
    if not PRESETS_FILE.exists():
        PRESETS_FILE.write_text("{}", encoding="utf-8")


# ==================================================
# TRANG CHỦ
# ==================================================

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")

        with FileLock(str(ACCOUNTS_FILE) + ".lock"):

            with open(ACCOUNTS_FILE, "r", encoding="utf-8") as file:

                accounts = [
                    json.loads(line)
                    for line in file
                    if line.strip()
                ]

        # Tìm tài khoản
        user = next(
            (a for a in accounts if a["username"] == username),
            None
        )

        # Kiểm tra tài khoản và mật khẩu
        if user and check_password_hash(user["password_hash"], password):

            session.clear()
            session["username"] = username

            flash("Đăng nhập thành công!", "success")

            return redirect(url_for("index"))

        # Đăng nhập thất bại
        flash(
            "Tên tài khoản hoặc mật khẩu không chính xác!",
            "login-error"
        )

        return redirect(url_for("index"))

    return redirect(url_for("index"))


# ==================================================
# ĐĂNG XUẤT
# ==================================================

@app.route("/logout", methods=["POST"])
def logout():

    session.clear()

    flash("Đăng xuất thành công!", "success")

    return redirect(url_for("index"))


# ==================================================
# QUẢN LÝ PROFILE THỜI GIAN
# ==================================================

@app.route("/api/presets", methods=["GET", "POST"])
def manage_presets():

    username = session.get("username")

    if not username:
        return jsonify({"error": "Chưa đăng nhập"}), 401

    with FileLock(str(PRESETS_FILE) + ".lock"):

        with open(PRESETS_FILE, "r", encoding="utf-8") as file:

            data = json.load(file)

        # Lấy Profile của tài khoản
        if request.method == "GET":

            return jsonify(data.get(username, []))

        # Lưu Profile của tài khoản
        presets = request.get_json(silent=True)

        if not isinstance(presets, list) or len(presets) > 5:

            return jsonify({
                "error": "Danh sách không hợp lệ"
            }), 400

        # Kiểm tra thời gian hợp lệ
        for preset in presets:

            if (
                not isinstance(preset, str)
                or not re.fullmatch(
                    r"[0-9]{2}[0-5][0-9][0-5][0-9]",
                    preset
                )
                or preset == "000000"
            ):

                return jsonify({
                    "error": "Thời gian không hợp lệ"
                }), 400

        # Kiểm tra Profile bị trùng
        if len(set(presets)) != len(presets):

            return jsonify({
                "error": "Profile bị trùng"
            }), 400

        data[username] = presets

        # Lưu dữ liệu
        temp_file = PRESETS_FILE.with_suffix(".tmp")

        temp_file.write_text(
            json.dumps(data, indent=4),
            encoding="utf-8"
        )

        os.replace(temp_file, PRESETS_FILE)

    return jsonify({"success": True})


# ==================================================
# KHỞI ĐỘNG FLASK
# ==================================================

if __name__ == "__main__":
    app.run(debug=False, port=8000)
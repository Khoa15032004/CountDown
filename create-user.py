import json
import re
from getpass import getpass
from app import ACCOUNTS_FILE
from filelock import FileLock
from werkzeug.security import generate_password_hash

username = input("Tên tài khoản: ").strip().lower()
password = getpass("Mật khẩu: ")

if not re.fullmatch(r"[a-z0-9_]{3,30}", username):
    raise SystemExit("Tên tài khoản không hợp lệ!")

with FileLock(str(ACCOUNTS_FILE) + ".lock"):

    with open(ACCOUNTS_FILE, "r", encoding="utf-8") as file:
        accounts = [
            json.loads(line)
            for line in file
            if line.strip()
        ]

    if any(a["username"] == username for a in accounts):
        raise SystemExit("Tài khoản đã tồn tại!")

    account = {
        "username": username,
        "password_hash": generate_password_hash(password)
    }

    with open(ACCOUNTS_FILE, "a", encoding="utf-8") as file:
        file.write(json.dumps(account) + "\n")

print("Tạo tài khoản thành công!")
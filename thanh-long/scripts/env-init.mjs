// npm run env:init – tạo .env.local với các chuỗi bí mật ngẫu nhiên. Không ghi đè tệp đã có.
import fs from "node:fs"; import { randomBytes } from "node:crypto"; const r = () => randomBytes(24).toString("base64url");
if (fs.existsSync(".env.local")) { console.log("Đã có .env.local, giữ nguyên."); process.exit(0); }
fs.writeFileSync(".env.local", `# Tệp bí mật, không đưa lên GitHub, không gửi cho ai.

# Dán 3 dòng này từ trang Supabase của dự án:
# 1) Nút Connect > Transaction pooler. Thay [YOUR-PASSWORD] bằng mật khẩu database
DATABASE_URL=
# 2) Project Settings > Data API > Project URL
SUPABASE_URL=
# 3) Project Settings > API Keys > Secret key (sb_secret_...)
SUPABASE_SERVICE_ROLE_KEY=

# Đã tự sinh, không cần sửa
ADMIN_SETUP_TOKEN=${r()}
RATE_SALT=${r()}

# Còn đang thử trên máy nên vẫn hiện sản phẩm mẫu. Đổi thành false khi mở cho khách
SHOW_DEMO_DATA=true
`); console.log("Đã tạo .env.local. Mở tệp và điền 3 dòng trống.");

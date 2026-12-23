/** npm run db:migrate – tạo bảng và nạp dữ liệu ban đầu vào DATABASE_URL. Chạy lại nhiều lần không sao. */
import { db, migrate, isDemo } from "../src/lib/db";
if (isDemo) { console.error("Chưa có DATABASE_URL. Đặt biến này trong .env.local rồi chạy lại."); process.exit(1); }
await migrate(await db()); console.log("Đã cập nhật cơ sở dữ liệu."); process.exit(0);

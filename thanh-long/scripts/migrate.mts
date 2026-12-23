/** npm run db:migrate – tạo bảng và nạp dữ liệu ban đầu vào DATABASE_URL. Chạy lại nhiều lần không sao. */
import { db, migrate, isDemo } from "../src/lib/db"; import { ensureBuckets } from "../src/lib/storage";
if (isDemo) { console.error("Chưa có DATABASE_URL. Đặt biến này trong .env.local rồi chạy lại."); process.exit(1); }
await migrate(await db()); console.log("Đã cập nhật cơ sở dữ liệu."); console.log(await ensureBuckets() ? "Kho ảnh media và leads đã sẵn sàng." : "Chưa có khoá Supabase nên bỏ qua kho ảnh."); process.exit(0);

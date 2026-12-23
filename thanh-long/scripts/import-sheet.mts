/** npm run db:import -- data/san-pham-thi-truong.xlsx – nhập sheet sản phẩm vào CSDL đang cấu hình, giống nút “Nhập hàng loạt”. */
import { readSheet } from "read-excel-file/node"; import { importRows } from "../src/lib/import";
const f = process.argv[2]; if (!f) { console.error("Thiếu đường dẫn file .xlsx"); process.exit(1); }
try { const r = await importRows((await readSheet(f)) as unknown[][]); console.log(`Thêm ${r.added}, cập nhật ${r.updated}, bỏ qua ${r.errors.length}`); r.errors.forEach((e) => console.log(" - " + e)); process.exit(r.errors.length ? 1 : 0); } catch (e) { console.error((e as Error).message); process.exit(1); }

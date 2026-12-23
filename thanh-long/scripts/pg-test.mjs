/** Postgres thử trên máy (PGlite qua socket) để kiểm tra đường chạy DATABASE_URL mà không cần dịch vụ ngoài. */
import { PGlite } from "@electric-sql/pglite"; import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
const s = new PGLiteSocketServer({ db: await PGlite.create(), port: +(process.argv[2] ?? 5544), host: "127.0.0.1", maxConnections: 10 }); await s.start(); console.log("postgres thử ở 127.0.0.1:" + (process.argv[2] ?? 5544)); setInterval(() => {}, 1e6);

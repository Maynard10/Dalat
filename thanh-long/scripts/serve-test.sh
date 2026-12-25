#!/bin/bash
# Mở ba server thử trên bản đã build: 3112 CSDL nhúng, 3113 Postgres, 3114 website thật chưa xác nhận sản phẩm. Ctrl+C để dừng cả ba.
cd "$(dirname "$0")/.."; trap 'kill $(jobs -p)' EXIT
node scripts/pg-test.mjs 5546 & node scripts/pg-test.mjs 5547 & sleep 4; PG=postgres://postgres:postgres@127.0.0.1; export DATABASE_POOL_MAX=1
# Next tự đọc .env.local: đặt rỗng để bản thử không bao giờ chạm vào Supabase thật
export DATABASE_URL= SUPABASE_URL= SUPABASE_SERVICE_ROLE_KEY= ADMIN_SETUP_TOKEN= SHOW_DEMO_DATA= SHARE_URL=
DATABASE_URL=$PG:5546/postgres npm run -s db:migrate & DATABASE_URL=$PG:5547/postgres npm run -s db:migrate & wait %3 %4
DEMO_DB_DIR=.data/thu-$$ node node_modules/next/dist/bin/next start -p 3112 &
DATABASE_URL=$PG:5546/postgres SHOW_DEMO_DATA=true ADMIN_SETUP_TOKEN=ma-thu-may-nay node node_modules/next/dist/bin/next start -p 3113 &
DATABASE_URL=$PG:5547/postgres node node_modules/next/dist/bin/next start -p 3114 & wait

-- Tài khoản khách hàng (không bắt buộc). Đăng nhập bằng số điện thoại + mật khẩu, tách hẳn tài khoản quản trị.
create table customers (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique, name text not null, password_hash text not null,
  customer_type text not null default 'gia-dinh' check (customer_type in ('gia-dinh','tho','nha-thau')),
  address text not null default '',
  lists jsonb not null default '{}', -- danh sách báo giá, sản phẩm quan tâm, danh sách đã lưu
  active boolean not null default true,
  created_at timestamptz not null default now(), last_login_at timestamptz
);
create table customer_sessions (
  token_hash text primary key, customer_id uuid not null references customers(id) on delete cascade,
  expires_at timestamptz not null, created_at timestamptz not null default now()
);
create index customer_sessions_customer on customer_sessions(customer_id);
-- Xoá tài khoản thì yêu cầu báo giá vẫn còn ở cửa hàng, chỉ bỏ liên kết.
alter table leads add column customer_id uuid references customers(id) on delete set null;
create index leads_customer on leads(customer_id) where customer_id is not null;
alter table customers enable row level security;
alter table customer_sessions enable row level security;

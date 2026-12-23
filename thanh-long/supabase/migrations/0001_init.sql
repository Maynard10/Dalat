-- Điện Nước Thành Long – schema khởi tạo. Chạy được trên Supabase/PostgreSQL 15+ và PGlite.
create table settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique, name text not null,
  role text not null check (role in ('owner','staff')),
  password_hash text not null, active boolean not null default true,
  created_at timestamptz not null default now()
);
create table sessions (
  token_hash text primary key, user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null, created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, short text not null default '',
  description text not null default '', guide text not null default '',
  image text not null default '', children jsonb not null default '[]',
  sort int not null default 100, visible boolean not null default true,
  verified boolean not null default false
);

create table products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique, slug text not null unique, name text not null,
  brand text, category_id uuid references categories(id) on delete set null,
  summary text not null default '', description text not null default '', guide text not null default '',
  uses jsonb not null default '[]', specs jsonb not null default '[]',
  variant_label text not null default 'Quy cách', variants jsonb not null default '[]',
  unit text not null default 'cái',
  price int check (price is null or price > 0), old_price int check (old_price is null or old_price > 0),
  stock text not null default 'unconfirmed' check (stock in ('unconfirmed','in_stock','order','out')),
  warranty text not null default '', images jsonb not null default '[]', video text not null default '',
  audience jsonb not null default '[]', seasons jsonb not null default '[]', keywords text not null default '',
  faq jsonb not null default '[]', accessories jsonb not null default '[]',
  featured boolean not null default false, is_new boolean not null default false,
  visible boolean not null default true, is_demo boolean not null default false, safety boolean not null default false,
  sort int not null default 100,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index products_category on products(category_id) where visible;

create table banners (
  id uuid primary key default gen_random_uuid(),
  slot text not null check (slot in ('announcement','hero','side')),
  eyebrow text not null default '', title text not null, body text not null default '',
  cta_label text not null default '', cta_href text not null default '',
  image text not null default '', image_mobile text not null default '',
  theme text not null default 'petrol' check (theme in ('petrol','yellow','ivory','earth')),
  starts_at timestamptz, ends_at timestamptz, active boolean not null default true, sort int not null default 100,
  created_at timestamptz not null default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, tagline text not null default '', intro text not null default '',
  kind text not null default 'percent' check (kind in ('percent','amount','bulk','combo','gift','min_order','trade','in_store','other')),
  discount_value int not null default 0 check (discount_value >= 0),
  benefit text not null default '', min_order int not null default 0, terms text not null default '',
  banner text not null default '', banner_mobile text not null default '', theme text not null default 'petrol',
  starts_at timestamptz not null, ends_at timestamptz not null,
  state text not null default 'draft' check (state in ('draft','published','paused','ended')),
  placements jsonb not null default '["home","listing"]', cta_label text not null default 'Nhận ưu đãi',
  voucher_enabled boolean not null default false, voucher_limit int, voucher_days int not null default 14,
  tracking_code text not null default '', is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (ends_at > starts_at), check (kind <> 'percent' or discount_value <= 100)
);
create table campaign_products (
  campaign_id uuid not null references campaigns(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade, primary key (campaign_id, product_id)
);

create table vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, campaign_id uuid not null references campaigns(id) on delete cascade,
  visitor_id text not null, status text not null default 'claimed' check (status in ('claimed','redeemed','cancelled')),
  source text not null default '', claimed_at timestamptz not null default now(), expires_at timestamptz not null,
  redeemed_at timestamptz, redeemed_by uuid references users(id) on delete set null, order_value int,
  unique (campaign_id, visitor_id)
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  kind text not null check (kind in ('quote','advice','photo','sourcing','contact')),
  name text not null, phone text not null, address text not null default '', note text not null default '',
  customer_type text not null default 'gia-dinh', pickup_at timestamptz,
  source text not null default '', medium text not null default '', campaign text not null default '', visitor_id text not null default '',
  status text not null default 'new' check (status in ('new','contacted','quoted','won','followup','lost')),
  order_value int, won_at timestamptz, reply text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index leads_created on leads(created_at desc);
create table lead_items (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references leads(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  name text not null, spec text not null default '', qty numeric(12,2) not null default 1, unit text not null default '',
  note text not null default '', quoted_price int, sort int not null default 0
);
create table lead_notes (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references leads(id) on delete cascade,
  user_name text not null, body text not null, created_at timestamptz not null default now()
);
create table attachments (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references leads(id) on delete cascade,
  path text not null, mime text not null, size int not null, name text not null default ''
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, excerpt text not null default '', body text not null default '',
  cover text not null default '', topic text not null default '', products jsonb not null default '[]',
  minutes int not null default 4, published boolean not null default false,
  publish_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table events (
  id bigint generated always as identity primary key,
  name text not null, visitor_id text not null, session_id text not null, is_new boolean not null default false,
  path text not null default '', item text not null default '', label text not null default '',
  source text not null default '', medium text not null default '', campaign text not null default '',
  created_at timestamptz not null default now()
);
create index events_time on events(created_at, name);

create table rate_limits (key text not null, bucket bigint not null, hits int not null default 1, primary key (key, bucket));

-- Khoá mọi truy cập qua anon key của Supabase: chỉ máy chủ Next.js (role chủ sở hữu bảng) đọc/ghi được.
alter table settings enable row level security; alter table users enable row level security;
alter table sessions enable row level security; alter table categories enable row level security;
alter table products enable row level security; alter table banners enable row level security;
alter table campaigns enable row level security; alter table campaign_products enable row level security;
alter table vouchers enable row level security; alter table leads enable row level security;
alter table lead_items enable row level security; alter table lead_notes enable row level security;
alter table attachments enable row level security; alter table articles enable row level security;
alter table events enable row level security; alter table rate_limits enable row level security;

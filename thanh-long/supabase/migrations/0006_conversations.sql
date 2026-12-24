-- Trao đổi hai chiều cho từng yêu cầu: cửa hàng trả lời, gửi báo giá; khách đọc, nhắn lại, đồng ý ở link riêng /yeu-cau/<token>.
alter table leads add column token text not null default replace(gen_random_uuid()::text, '-', '');
create unique index leads_token on leads(token);
alter table leads add column waiting boolean not null default false;        -- khách vừa nhắn, cửa hàng chưa trả lời
alter table leads add column customer_unread int not null default 0;        -- số tin của cửa hàng khách chưa mở
alter table leads add column customer_seen_at timestamptz;                  -- lần cuối khách mở link

create table lead_messages (
  id uuid primary key default gen_random_uuid(),
  n bigint generated always as identity,                                    -- thứ tự tin
  lead_id uuid not null references leads(id) on delete cascade,
  sender text not null check (sender in ('shop','customer')),
  kind text not null default 'text' check (kind in ('text','quote','yes','no')),
  user_name text not null default '', body text not null default '',
  data jsonb,                                                               -- báo giá: bản chụp món, giá, tổng, hạn; không đổi sau khi gửi
  created_at timestamptz not null default now()
);
create index lead_messages_lead on lead_messages(lead_id, n);
alter table lead_messages enable row level security;
alter table attachments add column message_id uuid references lead_messages(id) on delete cascade;

-- Chuyển câu trả lời và đơn giá đã nhập theo kiểu cũ sang khung trao đổi
insert into lead_messages(lead_id, sender, body, created_at) select id, 'shop', reply, updated_at from leads where reply <> '';
insert into lead_messages(lead_id, sender, kind, data, created_at)
select l.id, 'shop', 'quote', jsonb_build_object('until', null, 'total', sum(round(i.quoted_price * i.qty)),
  'items', jsonb_agg(jsonb_build_object('name', i.name, 'spec', i.spec, 'qty', i.qty::float8, 'unit', i.unit, 'price', i.quoted_price) order by i.sort)), l.updated_at
from leads l join lead_items i on i.lead_id = l.id group by l.id having bool_and(i.quoted_price is not null);

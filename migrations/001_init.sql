create table if not exists subscribers (
  email text primary key,
  intent text not null,
  created_at timestamptz not null default now()
);

create table if not exists affiliate_clicks (
  id integer generated always as identity primary key,
  item_id text not null,
  created_at timestamptz not null default now()
);

create index if not exists affiliate_clicks_item_id_idx
  on affiliate_clicks (item_id);

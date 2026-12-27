create table if not exists page_visits (
  day date primary key,
  count integer not null default 0
);

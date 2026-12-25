create table if not exists page_visit_routes (
  day date not null,
  path text not null,
  count integer not null default 0,
  primary key (day, path)
);

alter table affiliate_clicks add column if not exists category text;
alter table affiliate_clicks add column if not exists target text;

update affiliate_clicks
set
  category = case
    when item_id in ('tech-house', 'afro-house', 'latin-house', 'bass-house', 'all-4-bundle') then 'pack'
    else 'affiliate'
  end,
  target = case item_id
    when 'tech-house' then 'pack:tech-house-vol-1'
    when 'afro-house' then 'pack:afro-house-vol-1'
    when 'latin-house' then 'pack:latin-house-vol-1'
    when 'bass-house' then 'pack:bass-house-vol-1'
    when 'all-4-bundle' then 'pack:bundle'
    else 'affiliate:' || item_id
  end
where target is null;

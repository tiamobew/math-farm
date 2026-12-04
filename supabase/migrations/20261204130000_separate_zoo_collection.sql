alter table public.profiles
  add column zoo_pets jsonb not null default '{}',
  add column zoo_decor jsonb not null default '{}',
  add column zoo_styles jsonb not null default '{}',
  add column zoo_state jsonb not null default '{}';

-- Preserve the previous rainbow collection for players who had already unlocked it.
update public.profiles p set zoo_pets=p.pets,zoo_decor=p.decor,zoo_styles=p.pet_styles,zoo_state=p.farm_state
where not exists (select 1 from public.shop_items s where s.active and s.type in ('pets','decor')
  and coalesce(((case when s.type='pets' then p.pets else p.decor end)->>s.id)::int,0)<1);

create or replace function public.zoo_get_farm()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'coins', p.coins,
    'pets', p.zoo_pets,
    'decor', p.zoo_decor,
    'petFood', p.pet_food,
    'petStyles', p.zoo_styles,
    'farmState', p.zoo_state,
    'shop', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'type', s.type,
          'id', s.id,
          'name', s.name,
          'emoji', s.emoji,
          'price', s.price
        ) order by s.type, s.sort_order
      )
      from public.shop_items s
      where s.active
    ), '[]'::jsonb)
  )
  from public.profiles p
  where p.id = auth.uid();
$$;
revoke all on function public.zoo_get_farm() from public,anon;
grant execute on function public.zoo_get_farm() to authenticated;

create or replace function public.zoo_purchase_item(p_type text, p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.shop_items%rowtype;
  p public.profiles%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_type not in ('pets', 'decor', 'food') then raise exception 'ประเภทสินค้าไม่ถูกต้อง'; end if;

  select * into s
  from public.shop_items
  where type = p_type and id = p_item_id and active;
  if not found then raise exception 'ไม่พบสินค้า'; end if;

  update public.profiles
  set coins = coins - s.price,
      zoo_pets = case
        when p_type = 'pets' then jsonb_set(
          zoo_pets, array[p_item_id], to_jsonb(coalesce((zoo_pets ->> p_item_id)::integer, 0) + 1), true
        ) else zoo_pets end,
      zoo_decor = case
        when p_type = 'decor' then jsonb_set(
          zoo_decor, array[p_item_id], to_jsonb(coalesce((zoo_decor ->> p_item_id)::integer, 0) + 1), true
        ) else zoo_decor end,
      pet_food = case when p_type = 'food' then pet_food + 1 else pet_food end
  where id = auth.uid() and coins >= s.price
  returning * into p;

  if not found then raise exception 'เหรียญไม่พอ'; end if;

  return jsonb_build_object(
    'coins', p.coins,
    'pets', p.zoo_pets,
    'decor', p.zoo_decor,
    'petFood', p.pet_food,
    'petStyles', p.zoo_styles
  );
end;
$$;
revoke all on function public.zoo_purchase_item(text,text) from public,anon;
grant execute on function public.zoo_purchase_item(text,text) to authenticated;

create or replace function public.zoo_feed_pet(p_pet_key text, p_accessory text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles%rowtype;
  v_type text;
  v_index integer;
  v_owned integer;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_pet_key !~ '^(chicken|duck|fish|pig|cow|pug):[0-9]+$' then raise exception 'รหัสสัตว์ไม่ถูกต้อง'; end if;
  if p_accessory not in ('hat', 'bow', 'bag', 'color_pink', 'color_blue', 'color_green', 'color_purple', 'color_gold') then
    raise exception 'ของตกแต่งไม่ถูกต้อง';
  end if;
  v_type := split_part(p_pet_key, ':', 1);
  v_index := split_part(p_pet_key, ':', 2)::integer;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found then raise exception 'ไม่พบผู้เล่น'; end if;
  v_owned := coalesce((p.zoo_pets ->> v_type)::integer, 0);
  if v_index < 0 or v_index >= v_owned then raise exception 'ไม่พบสัตว์ตัวนี้'; end if;
  if p.pet_food < 1 then raise exception 'อาหารสัตว์หมดแล้ว'; end if;
  update public.profiles
  set pet_food = pet_food - 1,
      zoo_styles = jsonb_set(zoo_styles, array[p_pet_key], to_jsonb(p_accessory), true)
  where id = auth.uid() returning * into p;
  return jsonb_build_object('petFood', p.pet_food, 'petStyles', p.zoo_styles, 'petKey', p_pet_key, 'accessory', p_accessory);
end;
$$;
revoke all on function public.zoo_feed_pet(text,text) from public,anon;
grant execute on function public.zoo_feed_pet(text,text) to authenticated;

create or replace function public.zoo_save_farm_state(p_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' then raise exception 'ข้อมูลฟาร์มไม่ถูกต้อง'; end if;
  update public.profiles set zoo_state = p_state where id = auth.uid();
  return p_state;
end;
$$;
revoke all on function public.zoo_save_farm_state(jsonb) from public,anon;
grant execute on function public.zoo_save_farm_state(jsonb) to authenticated;

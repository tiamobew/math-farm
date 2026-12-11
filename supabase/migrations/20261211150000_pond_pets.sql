begin;
insert into public.shop_items(type,id,name,emoji,price,sort_order) values ('pets','turtle','เต่า','🐢',550,9),('pets','otter','นาก','🦦',750,10) on conflict (type,id) do nothing;
create or replace function public.feed_pet(p_pet_key text, p_accessory text)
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
  if p_pet_key !~ '^(chicken|duck|fish|pig|cow|pug|sheep|korat|turtle|otter):[0-9]+$' then raise exception 'รหัสสัตว์ไม่ถูกต้อง'; end if;
  if p_accessory not in ('hat', 'bow', 'bag', 'color_pink', 'color_blue', 'color_green', 'color_purple', 'color_gold') and p_accessory !~ '^wear-[0-5]-[0-4]$' then
    raise exception 'ของตกแต่งไม่ถูกต้อง';
  end if;
  v_type := split_part(p_pet_key, ':', 1);
  v_index := split_part(p_pet_key, ':', 2)::integer;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found then raise exception 'ไม่พบผู้เล่น'; end if;
  v_owned := coalesce((p.pets ->> v_type)::integer, 0);
  if v_index < 0 or v_index >= v_owned then raise exception 'ไม่พบสัตว์ตัวนี้'; end if;
  if p.pet_food < 1 then raise exception 'อาหารสัตว์หมดแล้ว'; end if;
  update public.profiles
  set pet_food = pet_food - 1,
      pet_styles = jsonb_set(pet_styles, array[p_pet_key], public.equip_pet_item(pet_styles -> p_pet_key,p_accessory), true)
  where id = auth.uid() returning * into p;
  return jsonb_build_object('petFood', p.pet_food, 'petStyles', p.pet_styles, 'petKey', p_pet_key, 'accessory', p_accessory);
end;
$$;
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
  if p_pet_key !~ '^(chicken|duck|fish|pig|cow|pug|sheep|korat|turtle|otter):[0-9]+$' then raise exception 'รหัสสัตว์ไม่ถูกต้อง'; end if;
  if p_accessory not in ('hat', 'bow', 'bag', 'color_pink', 'color_blue', 'color_green', 'color_purple', 'color_gold') and p_accessory !~ '^wear-[0-5]-[0-4]$' then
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
      zoo_styles = jsonb_set(zoo_styles, array[p_pet_key], public.equip_pet_item(zoo_styles -> p_pet_key,p_accessory), true)
  where id = auth.uid() returning * into p;
  return jsonb_build_object('petFood', p.pet_food, 'petStyles', p.zoo_styles, 'petKey', p_pet_key, 'accessory', p_accessory);
end;
$$;

create or replace function public.purchase_item(p_type text, p_item_id text)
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
  if p_type = 'pets' and p_item_id = 'otter' then raise exception 'สัตว์นี้อยู่คนละด่าน'; end if;
  if p_type not in ('pets', 'decor', 'food') then raise exception 'ประเภทสินค้าไม่ถูกต้อง'; end if;

  select * into s
  from public.shop_items
  where type = p_type and id = p_item_id and active;
  if not found then raise exception 'ไม่พบสินค้า'; end if;

  update public.profiles
  set coins = coins - s.price,
      pets = case
        when p_type = 'pets' then jsonb_set(
          pets, array[p_item_id], to_jsonb(coalesce((pets ->> p_item_id)::integer, 0) + 1), true
        ) else pets end,
      decor = case
        when p_type = 'decor' then jsonb_set(
          decor, array[p_item_id], to_jsonb(coalesce((decor ->> p_item_id)::integer, 0) + 1), true
        ) else decor end,
      pet_food = case when p_type = 'food' then pet_food + 1 else pet_food end
  where id = auth.uid() and coins >= s.price
  returning * into p;

  if not found then raise exception 'เหรียญไม่พอ'; end if;

  return jsonb_build_object(
    'coins', p.coins,
    'pets', p.pets,
    'decor', p.decor,
    'petFood', p.pet_food,
    'petStyles', p.pet_styles
  );
end;
$$;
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
  if p_type = 'pets' and p_item_id = 'turtle' then raise exception 'สัตว์นี้อยู่คนละด่าน'; end if;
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
commit;

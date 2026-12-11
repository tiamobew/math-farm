begin;
create or replace function public.pet_wear_slot(id text)
returns text language sql immutable set search_path = '' as $$
  select case
    when id = 'hat' or id ~ '^wear-[13]-' then 'head'
    when id = 'bow' or id ~ '^wear-0-' then 'neck'
    when id ~ '^wear-2-' then 'eyes'
    when id = 'bag' or id ~ '^wear-4-' then 'back'
    when id ~ '^wear-5-' then 'feet'
    else 'color' end;
$$;
create or replace function public.equip_pet_item(outfit jsonb, item text)
returns jsonb language sql immutable set search_path = '' as $$
  select (case jsonb_typeof(outfit)
    when 'object' then outfit
    when 'string' then jsonb_build_object(public.pet_wear_slot(outfit #>> '{}'), outfit)
    else '{}'::jsonb end) || jsonb_build_object(public.pet_wear_slot(item),item);
$$;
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
  if p_pet_key !~ '^(chicken|duck|fish|pig|cow|pug|sheep|korat):[0-9]+$' then raise exception 'รหัสสัตว์ไม่ถูกต้อง'; end if;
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
  if p_pet_key !~ '^(chicken|duck|fish|pig|cow|pug|sheep|korat):[0-9]+$' then raise exception 'รหัสสัตว์ไม่ถูกต้อง'; end if;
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
commit;

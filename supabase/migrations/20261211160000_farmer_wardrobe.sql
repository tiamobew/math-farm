alter table public.profiles add column if not exists farmer_look jsonb not null default '{}';
alter table public.profiles add column if not exists farmer_clothes jsonb not null default '{}';

create or replace function public.farmer_wardrobe(action text, item text default null, appearance jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  player public.profiles%rowtype;
  cost int;
  slot text;
  equipped text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into strict player from public.profiles where id=auth.uid() for update;
  if action='buy' then
    cost := case item when 'denim' then 350 when 'apron' then 350 when 'raincoat' then 450 when 'straw' then 140 when 'cap' then 140 when 'visor' then 140 when 'rainboots' then 180 when 'sneakers' then 180 when 'gardenboots' then 180 when 'gloves' then 110 when 'glasses' then 150 end;
    if cost is null then raise exception 'ไม่พบสินค้า'; end if;
    if not (player.farmer_clothes ? item) then
      if player.coins<cost then raise exception 'เหรียญไม่พอ'; end if;
      update public.profiles set coins=coins-cost, farmer_clothes=farmer_clothes||jsonb_build_object(item,true) where id=player.id returning * into player;
    end if;
  elsif action='save' then
    if coalesce(appearance->>'hair','') !~ '^[0-7]$' or coalesce(appearance->>'hairColor','') !~ '^[0-5]$'
      or coalesce(appearance->>'skin','') !~ '^[0-2]$' or jsonb_typeof(appearance->'wear') is distinct from 'object' then raise exception 'รูปแบบตัวละครไม่ถูกต้อง'; end if;
    for slot,equipped in select * from jsonb_each_text(appearance->'wear') loop
      if not(player.farmer_clothes ? equipped) or slot is distinct from
        (case when equipped in ('denim','apron','raincoat') then 'body' when equipped in ('straw','cap','visor') then 'head'
        when equipped in ('rainboots','sneakers','gardenboots') then 'feet' when equipped='gloves' then 'hands' when equipped='glasses' then 'eyes' end)
        then raise exception 'อุปกรณ์นี้ยังใช้ไม่ได้'; end if;
    end loop;
    update public.profiles set farmer_look=jsonb_build_object('hair',appearance->'hair','hairColor',appearance->'hairColor','skin',appearance->'skin','wear',appearance->'wear') where id=player.id returning * into player;
  elsif action is distinct from 'get' then raise exception 'ไม่รู้จักคำสั่ง';
  end if;
  return jsonb_build_object('look',player.farmer_look,'owned',player.farmer_clothes,'coins',player.coins);
end;
$$;
revoke all on function public.farmer_wardrobe(text,text,jsonb) from public, anon;
grant execute on function public.farmer_wardrobe(text,text,jsonb) to authenticated;

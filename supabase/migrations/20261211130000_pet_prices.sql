update public.shop_items as item set price = revised.price
from (values ('chicken',350), ('duck',650), ('fish',500), ('pig',850), ('cow',1200), ('pug',1000), ('sheep',700), ('korat',550) ) as revised(id,price)
where item.type = 'pets' and item.id = revised.id;

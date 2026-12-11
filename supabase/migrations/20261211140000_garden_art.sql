insert into public.shop_items(type,id,name,emoji,price,sort_order) values
('decor','bench','ม้านั่งเหล็กดัด','🪑',550,20),
('decor','garden_tree','ต้นไม้สวนผลไม้','🌳',950,21),
('decor','parasol','ร่มบังแดด','⛱️',650,22),
('decor','path','ทางเดินหิน','🪨',250,23),
('decor','planter','กระถางดินเผา','🪴',300,24),
('decor','bicycle','จักรยานตะกร้าดอกไม้','🚲',850,25),
('decor','gold_axe','ขวานด้ามทอง','🪓',1200,26)
on conflict (type,id) do nothing;

update public.questions set coins = case when score <= 1 then 25 when score <= 3 then 50 else 100 end where active and farm_stage in (1,2);

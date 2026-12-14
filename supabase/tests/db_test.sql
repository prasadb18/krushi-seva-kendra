-- Run by run.sh. Every block fails loudly; reaching the end means all checks passed.
\set ON_ERROR_STOP 1
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set OWNER '00000000-0000-0000-0000-0000000000cc'

create function pg_temp.expect_error(q text, pat text) returns void language plpgsql as $$
begin
  execute q;
  raise exception 'FAIL: expected "%" from: %', pat, q;
exception when others then
  if sqlerrm like 'FAIL:%' or sqlerrm not like '%' || pat || '%' then raise; end if;
end $$;

create function pg_temp.act(uid text) returns void language sql as $$
  select set_config('role', case when uid is null then 'anon' else 'authenticated' end, true),
         set_config('request.jwt.claim.sub', coalesce(uid, ''), true);
$$;

-- fixtures (as table owner)
insert into auth.users (id, phone) values (:'A', '+919800000001'), (:'B', '+919800000002'), (:'OWNER', '+919800000003');
insert into staff values (:'OWNER');
insert into products (id, category_id, name, ingredient, toxicity, dose_per_acre, waiting_days)
  values ('imida', 'insecticides', '{"mr":"इमिडाक्लोप्रिड"}', 'Imidacloprid 17.8% SL', 'yellow', '40–50 ml', 21);
insert into products (id, category_id, name) values ('urea', 'fertilizers', '{"mr":"युरिया"}');
insert into pack_sizes (product_id, label, price, mrp, stock) values ('imida', '250 ml', 245, 290, 5), ('urea', '45 kg', 267, 267, 10);

\echo 'signup trigger creates farmer rows'
do $$ begin assert (select count(*) from farmers) = 3; end $$;

\echo 'active pesticide without label safety data is rejected'
select pg_temp.expect_error($q$insert into products (id, category_id, name) values ('bad', 'insecticides', '{"mr":"x"}')$q$, 'needs toxicity');
select pg_temp.expect_error($q$insert into products (id, category_id, name) values ('bad', 'seeds', '{"en":"no marathi"}')$q$, 'check constraint');

\echo 'anon reads catalogue but not orders, and cannot order'
begin;
select pg_temp.act(null);
do $$ begin assert (select count(*) from products) = 2; assert (select count(*) from categories) = 11; end $$;
select pg_temp.expect_error($q$select place_order('[{"pack_size_id":1,"qty":1}]', 'pickup', 'cash')$q$, 'permission denied');
rollback;

\echo 'farmer A places a delivery order: server prices, merged lines, stock decremented'
begin;
select pg_temp.act(:'A');
select place_order('[{"pack_size_id":1,"qty":2},{"pack_size_id":2,"qty":1},{"pack_size_id":1,"qty":1}]',
                   'delivery', 'upi', current_date + 1, '8–11', 'Vadgaon') as order_id \gset
commit;
do $$ begin
  assert (select stock from pack_sizes where id = 1) = 2, 'imida stock';
  assert (select stock from pack_sizes where id = 2) = 9, 'urea stock';
  assert (select subtotal from orders where id = 1001) = 245 * 3 + 267, 'subtotal';
  assert (select total from orders where id = 1001) = 245 * 3 + 267 + 40, 'total incl. delivery';
  assert (select qty from order_items where order_id = 1001 and pack_size_id = 1) = 3, 'merged qty';
end $$;

\echo 'out of stock aborts the whole order'
begin;
select pg_temp.act(:'A');
select pg_temp.expect_error($q$select place_order('[{"pack_size_id":2,"qty":1},{"pack_size_id":1,"qty":99}]', 'pickup', 'cash')$q$, 'out of stock');
commit;
do $$ begin
  assert (select stock from pack_sizes where id = 2) = 9, 'urea stock untouched';
  assert (select count(*) from orders) = 1, 'no extra order';
end $$;

\echo 'bad input is rejected'
begin;
select pg_temp.act(:'A');
select pg_temp.expect_error($q$select place_order('[]', 'pickup', 'cash')$q$, 'cart is empty');
select pg_temp.expect_error($q$select place_order('[{"pack_size_id":1,"qty":-1}]', 'pickup', 'cash')$q$, 'invalid cart line');
select pg_temp.expect_error($q$select place_order('[{"pack_size_id":1,"qty":1}]', 'delivery', 'cash')$q$, 'needs a day');
rollback;

\echo 'khata needs owner approval; farmer cannot approve themself'
begin;
select pg_temp.act(:'A');
select pg_temp.expect_error($q$select place_order('[{"pack_size_id":2,"qty":1}]', 'pickup', 'khata')$q$, 'khata is not enabled');
select pg_temp.expect_error($q$update farmers set khata_allowed = true$q$, 'only the shop');
update farmers set name = 'Ramesh Patil', acres = 4, crop_ids = '{onion,gram}';
commit;

begin;
select pg_temp.act(:'OWNER');
update farmers set khata_allowed = true where id = '00000000-0000-0000-0000-00000000000a';
commit;

begin;
select pg_temp.act(:'A');
select place_order('[{"pack_size_id":2,"qty":1}]', 'pickup', 'khata');
do $$ begin assert (select sum(amount) from khata_entries) = 267, 'khata entry'; end $$;
commit;

\echo 'farmers see only their own data and cannot write orders or catalogue'
begin;
select pg_temp.act(:'B');
do $$ begin
  assert (select count(*) from orders) = 0, 'B sees no orders';
  assert (select count(*) from order_items) = 0, 'B sees no items';
  assert (select count(*) from khata_entries) = 0, 'B sees no khata';
  assert (select count(*) from farmers) = 1, 'B sees only self';
end $$;
update orders set status = 'delivered';
do $$ begin assert (select count(*) from orders where status = 'delivered') = 0; end $$;
select pg_temp.expect_error($q$insert into orders (farmer_id, fulfilment, pay_method) values (auth.uid(), 'pickup', 'cash')$q$, 'row-level security');
update pack_sizes set price = 1; -- RLS: silently matches no rows
do $$ begin assert (select price from pack_sizes where id = 1) = 245, 'price untouched'; end $$;
rollback;

begin;
select pg_temp.act(:'A');
do $$ begin assert (select count(*) from orders) = 2, 'A sees own orders'; end $$;
rollback;

begin;
select pg_temp.act(:'OWNER');
update orders set status = 'packed' where id = 1001;
do $$ begin assert (select count(*) from orders) = 2, 'owner sees all'; end $$;
commit;

\echo 'ALL DB TESTS PASSED'

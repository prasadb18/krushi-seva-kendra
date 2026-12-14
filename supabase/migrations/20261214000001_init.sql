-- Krushi Seva Kendra: core schema, RLS, order placement.
-- Localised text is jsonb {"mr": "...", "hi": "...", "en": "..."}; Marathi is required, the app falls back to it.

create type toxicity as enum ('red', 'yellow', 'blue', 'green');
create type fulfilment as enum ('pickup', 'delivery');
create type pay_method as enum ('upi', 'cash', 'khata');
create type order_status as enum ('placed', 'packed', 'out_for_delivery', 'delivered', 'picked_up', 'cancelled');
create type pay_status as enum ('pending', 'paid', 'failed', 'refunded');

create function is_i18n(j jsonb) returns boolean
language sql immutable as $$
  select jsonb_typeof(j) = 'object' and coalesce(j ->> 'mr', '') <> ''
$$;

-- ---------------------------------------------------------------- people

-- Shop owner / staff accounts. Rows are added by hand in the dashboard (service role).
create table staff (
  user_id uuid primary key references auth.users on delete cascade
);

create function is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid())
$$;

create table farmers (
  id uuid primary key references auth.users on delete cascade,
  phone text,
  name text,
  village text,
  landmark text,
  acres numeric(6, 1) check (acres >= 0),
  crop_ids text[] not null default '{}',
  lang text not null default 'mr' check (lang in ('mr', 'hi', 'en')),
  khata_allowed boolean not null default false, -- owner approves credit per farmer
  created_at timestamptz not null default now()
);

-- Every new auth user (phone OTP sign-up) gets a farmer row.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.farmers (id, phone) values (new.id, new.phone);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function handle_new_user();

-- Farmers edit their own profile but never their phone, credit permission or id.
-- No auth.uid() = dashboard / service role, which is trusted.
create function protect_farmer_columns() returns trigger
language plpgsql as $$
begin
  if auth.uid() is not null and not is_owner() and (
    new.id is distinct from old.id or
    new.phone is distinct from old.phone or
    new.khata_allowed is distinct from old.khata_allowed or
    new.created_at is distinct from old.created_at
  ) then
    raise exception 'only the shop can change these fields';
  end if;
  return new;
end $$;

create trigger farmers_protect before update on farmers
for each row execute function protect_farmer_columns();

-- ---------------------------------------------------------------- catalogue

create table categories (
  id text primary key, -- slug, e.g. 'insecticides'
  name jsonb not null check (is_i18n(name)),
  icon text,
  is_pesticide boolean not null default false,
  sort int not null default 0
);

create table crops (
  id text primary key,
  name jsonb not null check (is_i18n(name)),
  icon text,
  sort int not null default 0
);

create table pests (
  id text primary key,
  name jsonb not null check (is_i18n(name))
);

create table products (
  id text primary key, -- product_code from the shop spreadsheet
  category_id text not null references categories,
  brand text,
  name jsonb not null check (is_i18n(name)),
  ingredient text, -- active ingredient exactly as on the label, e.g. 'Imidacloprid 17.8% SL'
  how_to_use jsonb, -- {"mr": ["step 1", ...], ...}
  -- Safety values: copied from the pack label, checked by the owner.
  toxicity toxicity,
  dose_per_acre text,
  water_per_acre text,
  dose_per_pump text,
  waiting_days int check (waiting_days >= 0),
  label_verified boolean not null default false, -- app marks dose as SAMPLE until true
  images text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (toxicity is null or (dose_per_acre is not null and waiting_days is not null))
);
create index on products (category_id);

-- An active product in a pesticide category must carry its label safety data.
create function check_pesticide_safety() returns trigger
language plpgsql as $$
begin
  if new.is_active and new.toxicity is null
     and (select is_pesticide from categories where id = new.category_id) then
    raise exception 'pesticide % needs toxicity, dose_per_acre and waiting_days from the pack label', new.id;
  end if;
  return new;
end $$;

create trigger products_safety before insert or update on products
for each row execute function check_pesticide_safety();

create table product_crops (
  product_id text references products on delete cascade,
  crop_id text references crops on delete cascade,
  primary key (product_id, crop_id)
);
create index on product_crops (crop_id);

create table product_pests (
  product_id text references products on delete cascade,
  pest_id text references pests on delete cascade,
  primary key (product_id, pest_id)
);
create index on product_pests (pest_id);

create table pack_sizes (
  id bigint generated always as identity primary key,
  product_id text not null references products on delete cascade,
  label text not null, -- '250 ml', '45 kg'
  price numeric(10, 2) not null check (price > 0), -- selling price incl. GST
  mrp numeric(10, 2) not null check (mrp >= price),
  stock int not null default 0 check (stock >= 0),
  sort int not null default 0,
  unique (product_id, label)
);

-- ---------------------------------------------------------------- orders & money

create table orders (
  id bigint generated always as identity (start with 1001) primary key, -- shown as NP-1001
  farmer_id uuid not null references farmers,
  status order_status not null default 'placed',
  fulfilment fulfilment not null,
  slot_date date,
  slot text,
  address text,
  pay_method pay_method not null,
  pay_status pay_status not null default 'pending',
  subtotal numeric(10, 2) not null default 0,
  delivery_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);
create index on orders (farmer_id, created_at desc);

create table order_items (
  order_id bigint references orders on delete cascade,
  pack_size_id bigint references pack_sizes,
  product_name jsonb not null, -- snapshots: the bill must not change if the catalogue does
  pack_label text not null,
  qty int not null check (qty > 0),
  price numeric(10, 2) not null,
  mrp numeric(10, 2) not null,
  primary key (order_id, pack_size_id)
);

-- Khata ledger: positive = farmer owes the shop (purchase), negative = farmer paid.
create table khata_entries (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers,
  order_id bigint references orders,
  amount numeric(10, 2) not null check (amount <> 0),
  note text,
  created_at timestamptz not null default now()
);
create index on khata_entries (farmer_id, created_at desc);

-- Written by the payment Edge Function (service role) or the owner.
create table payments (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers,
  order_id bigint references orders, -- null = khata repayment
  amount numeric(10, 2) not null check (amount > 0),
  method pay_method not null check (method <> 'khata'),
  status pay_status not null default 'pending',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  created_at timestamptz not null default now()
);
create index on payments (farmer_id);

-- Prices, stock and totals are computed here, never trusted from the phone.
-- p_items: [{"pack_size_id": 12, "qty": 2}, ...]
create function place_order(
  p_items jsonb,
  p_fulfilment fulfilment,
  p_pay_method pay_method,
  p_slot_date date default null,
  p_slot text default null,
  p_address text default null
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_farmer farmers;
  v_order bigint;
  v_subtotal numeric := 0;
  -- ponytail: flat delivery fee; move to a settings table when owner mode needs to edit it.
  v_fee numeric := case when p_fulfilment = 'delivery' then 40 else 0 end;
  v_total numeric;
  it record;
  v_row record;
begin
  select * into v_farmer from farmers where id = auth.uid();
  if not found then
    raise exception 'not signed in';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'cart is empty';
  end if;
  if p_pay_method = 'khata' and not v_farmer.khata_allowed then
    raise exception 'khata is not enabled for this farmer';
  end if;
  if p_fulfilment = 'delivery' and (p_slot_date is null or p_slot is null or coalesce(trim(p_address), '') = '') then
    raise exception 'delivery needs a day, slot and address';
  end if;
  if p_slot_date < current_date then
    raise exception 'delivery day is in the past';
  end if;

  insert into orders (farmer_id, fulfilment, slot_date, slot, address, pay_method, delivery_fee)
  values (v_farmer.id, p_fulfilment, p_slot_date, p_slot, p_address, p_pay_method, v_fee)
  returning id into v_order;

  for it in
    select (e ->> 'pack_size_id')::bigint as pack_size_id, sum((e ->> 'qty')::int) as qty
    from jsonb_array_elements(p_items) e
    group by 1
  loop
    if it.pack_size_id is null or it.qty is null or it.qty < 1 or it.qty > 999 then
      raise exception 'invalid cart line';
    end if;

    -- Conditional decrement: row lock + stock check in one statement, safe under concurrent orders.
    update pack_sizes ps set stock = ps.stock - it.qty
    from products p
    where ps.id = it.pack_size_id and p.id = ps.product_id and p.is_active and ps.stock >= it.qty
    returning p.name, ps.label, ps.price, ps.mrp into v_row;
    if not found then
      raise exception 'out of stock: pack size %', it.pack_size_id using errcode = 'P0001', hint = 'out_of_stock';
    end if;

    insert into order_items (order_id, pack_size_id, product_name, pack_label, qty, price, mrp)
    values (v_order, it.pack_size_id, v_row.name, v_row.label, it.qty, v_row.price, v_row.mrp);
    v_subtotal := v_subtotal + v_row.price * it.qty;
  end loop;

  v_total := v_subtotal + v_fee;
  update orders set subtotal = v_subtotal, total = v_total where id = v_order;

  if p_pay_method = 'khata' then
    insert into khata_entries (farmer_id, order_id, amount, note)
    values (v_farmer.id, v_order, v_total, 'NP-' || v_order);
  end if;

  return v_order;
end $$;

revoke execute on function place_order from public, anon;
grant execute on function place_order to authenticated;

-- ---------------------------------------------------------------- row level security

alter table staff enable row level security;
alter table farmers enable row level security;
alter table categories enable row level security;
alter table crops enable row level security;
alter table pests enable row level security;
alter table products enable row level security;
alter table product_crops enable row level security;
alter table product_pests enable row level security;
alter table pack_sizes enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table khata_entries enable row level security;
alter table payments enable row level security;

create policy "see own staff row" on staff for select using (user_id = auth.uid());

create policy "farmer reads self, owner reads all" on farmers for select using (id = auth.uid() or is_owner());
create policy "farmer updates self, owner updates all" on farmers for update using (id = auth.uid() or is_owner());

-- Catalogue: anyone may read (offline catalogue, browsing before login); only the owner writes.
create policy "public read" on categories for select using (true);
create policy "public read" on crops for select using (true);
create policy "public read" on pests for select using (true);
create policy "public read active" on products for select using (is_active or is_owner());
create policy "public read" on product_crops for select using (true);
create policy "public read" on product_pests for select using (true);
create policy "public read" on pack_sizes for select using (true);

create policy "owner writes" on categories for all using (is_owner()) with check (is_owner());
create policy "owner writes" on crops for all using (is_owner()) with check (is_owner());
create policy "owner writes" on pests for all using (is_owner()) with check (is_owner());
create policy "owner writes" on products for all using (is_owner()) with check (is_owner());
create policy "owner writes" on product_crops for all using (is_owner()) with check (is_owner());
create policy "owner writes" on product_pests for all using (is_owner()) with check (is_owner());
create policy "owner writes" on pack_sizes for all using (is_owner()) with check (is_owner());

-- Orders are created only through place_order(); farmers read their own, the owner manages all.
create policy "farmer reads own" on orders for select using (farmer_id = auth.uid() or is_owner());
create policy "owner updates" on orders for update using (is_owner()) with check (is_owner());

create policy "farmer reads own" on order_items for select
  using (exists (select 1 from orders o where o.id = order_id and (o.farmer_id = auth.uid() or is_owner())));

create policy "farmer reads own" on khata_entries for select using (farmer_id = auth.uid() or is_owner());
create policy "owner writes" on khata_entries for all using (is_owner()) with check (is_owner());

create policy "farmer reads own" on payments for select using (farmer_id = auth.uid() or is_owner());
create policy "owner writes" on payments for all using (is_owner()) with check (is_owner());

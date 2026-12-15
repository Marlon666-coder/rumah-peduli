-- =====================================================================
-- Yayasan Rumah Peduli - Skema database Supabase
-- Jalankan seluruh file ini sekali di Supabase Dashboard > SQL Editor,
-- atau lewat Supabase CLI: `supabase db push`.
--
-- Isi:
--   1. Tabel admin + fungsi is_admin()
--   2. Tabel program, rekening, donasi, penerima manfaat, keuangan,
--      laporan, berita/artikel, dokumentasi
--   3. Trigger (updated_at, total donasi per program, verifikasi)
--   4. Fungsi RPC publik (buat donasi, cek status, unggah bukti, statistik)
--   5. Row Level Security (RLS) untuk semua tabel
--   6. Storage bucket + policy (bukti transfer privat, media publik)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. ADMIN
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  created_at  timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. TABEL
-- ---------------------------------------------------------------------

-- Program santunan
create table if not exists public.programs (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique
                      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null check (char_length(title) between 3 and 160),
  category          text not null default 'santunan'
                      check (category in ('santunan','pendidikan','kesehatan','pangan','tempat_tinggal','darurat','lainnya')),
  summary           text not null default '' check (char_length(summary) <= 300),
  description       text not null default '',
  cover_url         text,
  target_amount     bigint not null default 0 check (target_amount >= 0),
  collected_amount  bigint not null default 0,  -- dihitung otomatis dari donasi terverifikasi
  donor_count       integer not null default 0, -- dihitung otomatis
  status            text not null default 'draft'
                      check (status in ('draft','active','completed')),
  is_featured       boolean not null default false,
  start_date        date,
  end_date          date,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index if not exists programs_status_idx on public.programs (status);

-- Rekening tujuan transfer
create table if not exists public.bank_accounts (
  id              uuid primary key default gen_random_uuid(),
  bank_name       text not null check (char_length(bank_name) between 2 and 60),
  account_number  text not null check (account_number ~ '^[0-9 .-]{5,30}$'),
  account_holder  text not null check (char_length(account_holder) between 2 and 100),
  is_active       boolean not null default true,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Transaksi donasi
create table if not exists public.donations (
  id                  uuid primary key default gen_random_uuid(),
  reference_code      text not null unique,
  program_id          uuid references public.programs (id) on delete set null,
  donor_name          text not null check (char_length(donor_name) between 2 and 100),
  donor_email         text check (donor_email is null or donor_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  donor_phone         text check (donor_phone is null or donor_phone ~ '^[0-9+ -]{8,20}$'),
  is_anonymous        boolean not null default false,
  message             text check (message is null or char_length(message) <= 500),
  amount              bigint not null check (amount >= 10000 and amount <= 1000000000),
  unique_code         smallint not null default 0 check (unique_code between 0 and 999),
  transfer_amount     bigint generated always as (amount + unique_code) stored,
  received_amount     bigint check (received_amount is null or received_amount > 0),
  payment_method      text not null check (payment_method in ('manual_transfer','midtrans')),
  bank_account_id     uuid references public.bank_accounts (id) on delete set null,
  proof_path          text,
  sender_name         text check (sender_name is null or char_length(sender_name) <= 100),
  sender_bank         text check (sender_bank is null or char_length(sender_bank) <= 60),
  proof_submitted_at  timestamptz,
  status              text not null default 'pending'
                        check (status in ('pending','verified','rejected')),
  admin_note          text check (admin_note is null or char_length(admin_note) <= 500),
  verified_at         timestamptz,
  verified_by         uuid references auth.users (id) on delete set null,
  gateway_token       text,
  gateway_payload     jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists donations_program_status_idx on public.donations (program_id, status);
create index if not exists donations_status_created_idx on public.donations (status, created_at desc);

-- Penerima manfaat (DATA PRIBADI: hanya admin yang dapat membaca)
create table if not exists public.beneficiaries (
  id             uuid primary key default gen_random_uuid(),
  full_name      text not null check (char_length(full_name) between 2 and 120),
  category       text not null default 'yatim'
                   check (category in ('yatim','piatu','yatim_piatu','dhuafa','lansia','disabilitas','lainnya')),
  gender         text check (gender in ('L','P')),
  birth_date     date,
  guardian_name  text,
  phone          text,
  address        text,
  school         text,
  notes          text,
  program_id     uuid references public.programs (id) on delete set null,
  status         text not null default 'active'
                   check (status in ('active','inactive','graduated')),
  joined_at      date not null default current_date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists beneficiaries_status_idx on public.beneficiaries (status);

-- Buku kas: pemasukan di luar donasi online, biaya operasional, penyaluran
create table if not exists public.finance_entries (
  id              uuid primary key default gen_random_uuid(),
  entry_type      text not null check (entry_type in ('income','operational','distribution')),
  category        text not null check (char_length(category) between 2 and 80),
  amount          bigint not null check (amount > 0),
  entry_date      date not null default current_date,
  description     text check (description is null or char_length(description) <= 500),
  program_id      uuid references public.programs (id) on delete set null,
  beneficiary_id  uuid references public.beneficiaries (id) on delete set null,
  is_public       boolean not null default true,
  created_by      uuid default auth.uid() references auth.users (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists finance_entries_date_idx on public.finance_entries (entry_date);

-- Dokumen laporan keuangan (PDF) yang dipublikasikan
create table if not exists public.financial_reports (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 3 and 160),
  period_label  text not null,
  period_start  date,
  period_end    date,
  summary       text,
  file_url      text,
  file_path     text,
  is_published  boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Berita & artikel
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null check (char_length(title) between 3 and 200),
  category      text not null default 'berita' check (category in ('berita','artikel')),
  excerpt       text check (excerpt is null or char_length(excerpt) <= 300),
  content       text not null default '',
  cover_url     text,
  status        text not null default 'draft' check (status in ('draft','published')),
  published_at  timestamptz,
  author_id     uuid default auth.uid() references auth.users (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists posts_status_published_idx on public.posts (status, published_at desc);

-- Foto dokumentasi kegiatan
create table if not exists public.documentations (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 2 and 160),
  caption       text,
  image_url     text not null,
  image_path    text not null,
  program_id    uuid references public.programs (id) on delete set null,
  taken_at      date,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. TRIGGER
-- ---------------------------------------------------------------------
drop trigger if exists programs_updated_at on public.programs;
create trigger programs_updated_at before update on public.programs
  for each row execute function public.set_updated_at();

drop trigger if exists bank_accounts_updated_at on public.bank_accounts;
create trigger bank_accounts_updated_at before update on public.bank_accounts
  for each row execute function public.set_updated_at();

drop trigger if exists donations_updated_at on public.donations;
create trigger donations_updated_at before update on public.donations
  for each row execute function public.set_updated_at();

drop trigger if exists beneficiaries_updated_at on public.beneficiaries;
create trigger beneficiaries_updated_at before update on public.beneficiaries
  for each row execute function public.set_updated_at();

drop trigger if exists finance_entries_updated_at on public.finance_entries;
create trigger finance_entries_updated_at before update on public.finance_entries
  for each row execute function public.set_updated_at();

drop trigger if exists financial_reports_updated_at on public.financial_reports;
create trigger financial_reports_updated_at before update on public.financial_reports
  for each row execute function public.set_updated_at();

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

-- Total terkumpul per program tidak boleh diubah manual; hanya lewat
-- refresh_program_totals() yang dipanggil saat donasi berubah.
create or replace function public.protect_program_totals()
returns trigger
language plpgsql
as $$
begin
  if coalesce(current_setting('app.refreshing_totals', true), 'off') <> 'on' then
    if tg_op = 'INSERT' then
      new.collected_amount := 0;
      new.donor_count := 0;
    else
      new.collected_amount := old.collected_amount;
      new.donor_count := old.donor_count;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists programs_protect_totals on public.programs;
create trigger programs_protect_totals before insert or update on public.programs
  for each row execute function public.protect_program_totals();

create or replace function public.refresh_program_totals(p_program_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('app.refreshing_totals', 'on', true);
  update public.programs p
     set collected_amount = coalesce((
           select sum(coalesce(d.received_amount, d.transfer_amount))
             from public.donations d
            where d.program_id = p.id and d.status = 'verified'), 0),
         donor_count = (
           select count(*)
             from public.donations d
            where d.program_id = p.id and d.status = 'verified')
   where p.id = p_program_id;
  perform set_config('app.refreshing_totals', 'off', true);
end;
$$;

create or replace function public.donations_after_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op in ('INSERT', 'UPDATE') and new.program_id is not null then
    perform public.refresh_program_totals(new.program_id);
  end if;
  if tg_op = 'DELETE' and old.program_id is not null then
    perform public.refresh_program_totals(old.program_id);
  elsif tg_op = 'UPDATE' and old.program_id is not null
        and old.program_id is distinct from new.program_id then
    perform public.refresh_program_totals(old.program_id);
  end if;
  return null;
end;
$$;

drop trigger if exists donations_refresh_totals on public.donations;
create trigger donations_refresh_totals
  after insert or update or delete on public.donations
  for each row execute function public.donations_after_change();

-- Catat siapa & kapan donasi diverifikasi
create or replace function public.donations_before_update()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'verified' then
      new.verified_at := now();
      new.verified_by := auth.uid();
      -- Kolom generated (transfer_amount) belum dihitung di BEFORE trigger,
      -- jadi dihitung langsung dari amount + unique_code.
      new.received_amount := coalesce(new.received_amount, new.amount + new.unique_code);
    elsif new.status = 'rejected' then
      new.verified_at := now();
      new.verified_by := auth.uid();
      new.received_amount := null;
    else
      new.verified_at := null;
      new.verified_by := null;
      new.received_amount := null;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists donations_status_change on public.donations;
create trigger donations_status_change before update on public.donations
  for each row execute function public.donations_before_update();

-- ---------------------------------------------------------------------
-- 4. FUNGSI RPC PUBLIK
-- ---------------------------------------------------------------------

-- Membuat donasi baru (dipanggil dari halaman donasi).
-- Pengunjung tidak bisa INSERT langsung ke tabel donations; semua validasi
-- dilakukan di sini.
create or replace function public.create_donation(
  p_program_id       uuid,
  p_donor_name       text,
  p_donor_email      text,
  p_donor_phone      text,
  p_is_anonymous     boolean,
  p_message          text,
  p_amount           bigint,
  p_payment_method   text,
  p_bank_account_id  uuid
)
returns table (
  reference_code   text,
  amount           bigint,
  unique_code      smallint,
  transfer_amount  bigint,
  payment_method   text,
  status           text
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_ref     text;
  v_code    smallint := 0;
  v_status  text;
begin
  select pr.status into v_status from public.programs pr where pr.id = p_program_id;
  if v_status is null or v_status <> 'active' then
    raise exception 'Program tidak ditemukan atau sedang tidak menerima donasi.';
  end if;

  if p_amount is null or p_amount < 10000 then
    raise exception 'Nominal donasi minimal Rp10.000.';
  end if;
  if p_amount > 1000000000 then
    raise exception 'Nominal donasi melebihi batas. Hubungi yayasan untuk donasi besar.';
  end if;

  if p_donor_name is null or char_length(trim(p_donor_name)) < 2 then
    raise exception 'Nama donatur wajib diisi.';
  end if;

  if p_payment_method = 'manual_transfer' then
    if p_bank_account_id is null or not exists (
      select 1 from public.bank_accounts b where b.id = p_bank_account_id and b.is_active
    ) then
      raise exception 'Pilih rekening tujuan transfer.';
    end if;
    -- Kode unik 3 digit memudahkan admin mencocokkan mutasi rekening
    v_code := (100 + floor(random() * 900))::smallint;
  elsif p_payment_method = 'midtrans' then
    v_code := 0;
  else
    raise exception 'Metode pembayaran tidak dikenal.';
  end if;

  loop
    v_ref := 'RP' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
             || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.donations d where d.reference_code = v_ref);
  end loop;

  insert into public.donations (
    reference_code, program_id, donor_name, donor_email, donor_phone,
    is_anonymous, message, amount, unique_code, payment_method, bank_account_id
  ) values (
    v_ref, p_program_id, trim(p_donor_name), nullif(trim(p_donor_email), ''),
    nullif(trim(p_donor_phone), ''), coalesce(p_is_anonymous, false),
    nullif(trim(p_message), ''), p_amount, v_code, p_payment_method,
    case when p_payment_method = 'manual_transfer' then p_bank_account_id end
  );

  return query
    select v_ref, p_amount, v_code, (p_amount + v_code)::bigint, p_payment_method, 'pending'::text;
end;
$$;

-- Cek status donasi berdasarkan kode referensi (tanpa data pribadi)
create or replace function public.get_donation_status(p_reference_code text)
returns table (
  reference_code      text,
  program_title       text,
  program_slug        text,
  donor_display_name  text,
  amount              bigint,
  unique_code         smallint,
  transfer_amount     bigint,
  payment_method      text,
  status              text,
  status_note         text,
  bank_name           text,
  account_number      text,
  account_holder      text,
  has_proof           boolean,
  proof_submitted_at  timestamptz,
  created_at          timestamptz,
  verified_at         timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select d.reference_code,
         p.title,
         p.slug,
         case when d.is_anonymous then 'Hamba Allah' else d.donor_name end,
         d.amount,
         d.unique_code,
         d.transfer_amount,
         d.payment_method,
         d.status,
         case when d.status = 'rejected' then d.admin_note end,
         b.bank_name,
         b.account_number,
         b.account_holder,
         d.proof_path is not null,
         d.proof_submitted_at,
         d.created_at,
         d.verified_at
    from public.donations d
    left join public.programs p on p.id = d.program_id
    left join public.bank_accounts b on b.id = d.bank_account_id
   where d.reference_code = upper(trim(p_reference_code));
$$;

-- Dipakai policy storage: bukti transfer hanya boleh diunggah ke folder
-- bernama kode referensi donasi yang masih menunggu verifikasi.
create or replace function public.can_upload_proof(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_object_name ~ '^RP[0-9]{6}-[A-Z0-9]{8}/[A-Za-z0-9._-]{1,120}$'
     and exists (
       select 1 from public.donations d
        where d.reference_code = split_part(p_object_name, '/', 1)
          and d.status = 'pending'
          and d.payment_method = 'manual_transfer'
     );
$$;

-- Mengaitkan file bukti transfer yang sudah diunggah dengan donasi
create or replace function public.submit_payment_proof(
  p_reference_code  text,
  p_proof_path      text,
  p_sender_name     text,
  p_sender_bank     text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text := upper(trim(p_reference_code));
begin
  if not exists (
    select 1 from public.donations d
     where d.reference_code = v_ref
       and d.status = 'pending'
       and d.payment_method = 'manual_transfer'
  ) then
    raise exception 'Donasi tidak ditemukan atau sudah diproses.';
  end if;

  if p_proof_path is null or split_part(p_proof_path, '/', 1) <> v_ref then
    raise exception 'Lokasi file bukti transfer tidak valid.';
  end if;

  if not exists (
    select 1 from storage.objects o
     where o.bucket_id = 'donation-proofs' and o.name = p_proof_path
  ) then
    raise exception 'File bukti transfer belum terunggah.';
  end if;

  if p_sender_name is null or char_length(trim(p_sender_name)) < 2 then
    raise exception 'Nama pemilik rekening pengirim wajib diisi.';
  end if;

  update public.donations
     set proof_path = p_proof_path,
         sender_name = trim(p_sender_name),
         sender_bank = nullif(trim(p_sender_bank), ''),
         proof_submitted_at = now()
   where reference_code = v_ref;

  return true;
end;
$$;

-- Statistik transparansi untuk beranda
create or replace function public.get_public_stats()
returns table (
  total_collected        bigint,
  total_distributed      bigint,
  donor_count            bigint,
  active_beneficiaries   bigint,
  active_programs        bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (coalesce((select sum(coalesce(received_amount, transfer_amount)) from public.donations where status = 'verified'), 0)
      + coalesce((select sum(amount) from public.finance_entries where entry_type = 'income' and is_public), 0))::bigint,
    coalesce((select sum(amount) from public.finance_entries where entry_type = 'distribution' and is_public), 0)::bigint,
    (select count(*) from public.donations where status = 'verified'),
    (select count(*) from public.beneficiaries where status = 'active'),
    (select count(*) from public.programs where status = 'active');
$$;

-- Daftar donatur terverifikasi (nama disamarkan bila anonim)
create or replace function public.get_recent_donors(p_program_id uuid default null, p_limit integer default 10)
returns table (
  display_name  text,
  amount        bigint,
  message       text,
  verified_at   timestamptz,
  program_title text
)
language sql
stable
security definer
set search_path = public
as $$
  select case when d.is_anonymous then 'Hamba Allah' else d.donor_name end,
         coalesce(d.received_amount, d.transfer_amount),
         d.message,
         d.verified_at,
         p.title
    from public.donations d
    left join public.programs p on p.id = d.program_id
   where d.status = 'verified'
     and (p_program_id is null or d.program_id = p_program_id)
   order by d.verified_at desc nulls last
   limit least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

-- Rekap keuangan bulanan untuk halaman laporan
create or replace function public.get_finance_summary(p_year integer)
returns table (
  month              integer,
  donation_income    bigint,
  other_income       bigint,
  operational        bigint,
  distribution       bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with months as (select generate_series(1, 12) as m),
  don as (
    select extract(month from (verified_at at time zone 'Asia/Jakarta'))::int as m,
           sum(coalesce(received_amount, transfer_amount)) as total
      from public.donations
     where status = 'verified'
       and extract(year from (verified_at at time zone 'Asia/Jakarta'))::int = p_year
     group by 1
  ),
  fin as (
    select extract(month from entry_date)::int as m, entry_type, sum(amount) as total
      from public.finance_entries
     where is_public and extract(year from entry_date)::int = p_year
     group by 1, 2
  )
  select months.m,
         coalesce((select total from don where don.m = months.m), 0)::bigint,
         coalesce((select total from fin where fin.m = months.m and entry_type = 'income'), 0)::bigint,
         coalesce((select total from fin where fin.m = months.m and entry_type = 'operational'), 0)::bigint,
         coalesce((select total from fin where fin.m = months.m and entry_type = 'distribution'), 0)::bigint
    from months
   order by months.m;
$$;

create or replace function public.get_finance_years()
returns table (year integer)
language sql
stable
security definer
set search_path = public
as $$
  select distinct y from (
    select extract(year from (verified_at at time zone 'Asia/Jakarta'))::int as y
      from public.donations where status = 'verified'
    union
    select extract(year from entry_date)::int from public.finance_entries where is_public
    union
    select extract(year from (now() at time zone 'Asia/Jakarta'))::int
  ) t
  order by y desc;
$$;

-- Hak eksekusi fungsi
revoke execute on function public.refresh_program_totals(uuid) from public, anon, authenticated;
revoke execute on function public.donations_after_change() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.create_donation(uuid, text, text, text, boolean, text, bigint, text, uuid) to anon, authenticated;
grant execute on function public.get_donation_status(text) to anon, authenticated;
grant execute on function public.can_upload_proof(text) to anon, authenticated;
grant execute on function public.submit_payment_proof(text, text, text, text) to anon, authenticated;
grant execute on function public.get_public_stats() to anon, authenticated;
grant execute on function public.get_recent_donors(uuid, integer) to anon, authenticated;
grant execute on function public.get_finance_summary(integer) to anon, authenticated;
grant execute on function public.get_finance_years() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.admins             enable row level security;
alter table public.programs           enable row level security;
alter table public.bank_accounts      enable row level security;
alter table public.donations          enable row level security;
alter table public.beneficiaries      enable row level security;
alter table public.finance_entries    enable row level security;
alter table public.financial_reports  enable row level security;
alter table public.posts              enable row level security;
alter table public.documentations     enable row level security;

-- Hak dasar tabel (RLS tetap membatasi baris yang boleh diakses)
grant usage on schema public to anon, authenticated;
grant select on public.programs, public.bank_accounts, public.finance_entries,
                public.financial_reports, public.posts, public.documentations
  to anon;
grant select, insert, update, delete on public.programs, public.bank_accounts,
                public.donations, public.beneficiaries, public.finance_entries,
                public.financial_reports, public.posts, public.documentations
  to authenticated;
grant select on public.admins to authenticated;
-- Data sensitif tidak pernah dibuka untuk pengunjung anonim
revoke all on public.donations, public.beneficiaries, public.admins from anon;

-- admins: user hanya bisa melihat barisnya sendiri. Penambahan admin
-- dilakukan lewat SQL Editor (lihat README).
drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- programs
drop policy if exists "programs_public_read" on public.programs;
create policy "programs_public_read" on public.programs
  for select to anon, authenticated
  using (status in ('active', 'completed') or public.is_admin());
drop policy if exists "programs_admin_insert" on public.programs;
create policy "programs_admin_insert" on public.programs
  for insert to authenticated with check (public.is_admin());
drop policy if exists "programs_admin_update" on public.programs;
create policy "programs_admin_update" on public.programs
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "programs_admin_delete" on public.programs;
create policy "programs_admin_delete" on public.programs
  for delete to authenticated using (public.is_admin());

-- bank_accounts
drop policy if exists "bank_public_read" on public.bank_accounts;
create policy "bank_public_read" on public.bank_accounts
  for select to anon, authenticated
  using (is_active or public.is_admin());
drop policy if exists "bank_admin_insert" on public.bank_accounts;
create policy "bank_admin_insert" on public.bank_accounts
  for insert to authenticated with check (public.is_admin());
drop policy if exists "bank_admin_update" on public.bank_accounts;
create policy "bank_admin_update" on public.bank_accounts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "bank_admin_delete" on public.bank_accounts;
create policy "bank_admin_delete" on public.bank_accounts
  for delete to authenticated using (public.is_admin());

-- donations: hanya admin. Pengunjung membuat donasi lewat create_donation().
drop policy if exists "donations_admin_select" on public.donations;
create policy "donations_admin_select" on public.donations
  for select to authenticated using (public.is_admin());
drop policy if exists "donations_admin_insert" on public.donations;
create policy "donations_admin_insert" on public.donations
  for insert to authenticated with check (public.is_admin());
drop policy if exists "donations_admin_update" on public.donations;
create policy "donations_admin_update" on public.donations
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "donations_admin_delete" on public.donations;
create policy "donations_admin_delete" on public.donations
  for delete to authenticated using (public.is_admin());

-- beneficiaries: hanya admin (data pribadi, sering kali anak-anak)
drop policy if exists "beneficiaries_admin_all" on public.beneficiaries;
create policy "beneficiaries_admin_all" on public.beneficiaries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- finance_entries
drop policy if exists "finance_public_read" on public.finance_entries;
create policy "finance_public_read" on public.finance_entries
  for select to anon, authenticated
  using (is_public or public.is_admin());
drop policy if exists "finance_admin_insert" on public.finance_entries;
create policy "finance_admin_insert" on public.finance_entries
  for insert to authenticated with check (public.is_admin());
drop policy if exists "finance_admin_update" on public.finance_entries;
create policy "finance_admin_update" on public.finance_entries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "finance_admin_delete" on public.finance_entries;
create policy "finance_admin_delete" on public.finance_entries
  for delete to authenticated using (public.is_admin());

-- financial_reports
drop policy if exists "reports_public_read" on public.financial_reports;
create policy "reports_public_read" on public.financial_reports
  for select to anon, authenticated
  using (is_published or public.is_admin());
drop policy if exists "reports_admin_insert" on public.financial_reports;
create policy "reports_admin_insert" on public.financial_reports
  for insert to authenticated with check (public.is_admin());
drop policy if exists "reports_admin_update" on public.financial_reports;
create policy "reports_admin_update" on public.financial_reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reports_admin_delete" on public.financial_reports;
create policy "reports_admin_delete" on public.financial_reports
  for delete to authenticated using (public.is_admin());

-- posts
drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read" on public.posts
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.is_admin());
drop policy if exists "posts_admin_insert" on public.posts;
create policy "posts_admin_insert" on public.posts
  for insert to authenticated with check (public.is_admin());
drop policy if exists "posts_admin_update" on public.posts;
create policy "posts_admin_update" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "posts_admin_delete" on public.posts;
create policy "posts_admin_delete" on public.posts
  for delete to authenticated using (public.is_admin());

-- documentations
drop policy if exists "docs_public_read" on public.documentations;
create policy "docs_public_read" on public.documentations
  for select to anon, authenticated
  using (is_published or public.is_admin());
drop policy if exists "docs_admin_insert" on public.documentations;
create policy "docs_admin_insert" on public.documentations
  for insert to authenticated with check (public.is_admin());
drop policy if exists "docs_admin_update" on public.documentations;
create policy "docs_admin_update" on public.documentations
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "docs_admin_delete" on public.documentations;
create policy "docs_admin_delete" on public.documentations
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- 6. STORAGE
-- ---------------------------------------------------------------------
-- donation-proofs: PRIVAT. Donatur hanya bisa mengunggah; hanya admin membaca.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('donation-proofs', 'donation-proofs', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- media: PUBLIK. Sampul program, foto berita, dokumentasi, PDF laporan.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "proofs_donor_upload" on storage.objects;
create policy "proofs_donor_upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'donation-proofs' and public.can_upload_proof(name));

drop policy if exists "proofs_admin_read" on storage.objects;
create policy "proofs_admin_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'donation-proofs' and public.is_admin());

drop policy if exists "proofs_admin_delete" on storage.objects;
create policy "proofs_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'donation-proofs' and public.is_admin());

drop policy if exists "media_admin_select" on storage.objects;
create policy "media_admin_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

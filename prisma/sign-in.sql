-- Google and phone sign-in. Only adds things: nothing existing is changed or removed.
alter table public."Customer" add column if not exists "googleId" text;
alter table public."Customer" add column if not exists "phoneVerifiedAt" timestamp(3);
alter table public."Customer" add column if not exists "authChangedAt" timestamp(3);
create unique index if not exists "Customer_googleId_key" on public."Customer" ("googleId");

create table if not exists public."PhoneCode" (
  "id" text primary key,
  "phone" text not null,
  "ip" text not null default '',
  "attempts" integer not null default 0,
  "expiresAt" timestamp(3) not null,
  "usedAt" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp
);
create index if not exists "PhoneCode_phone_createdAt_idx" on public."PhoneCode" ("phone", "createdAt");
create index if not exists "PhoneCode_createdAt_idx" on public."PhoneCode" ("createdAt");

-- Only the server may read or write it.
alter table public."PhoneCode" enable row level security;
revoke all on public."PhoneCode" from anon, authenticated;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

create table if not exists roles (
  id serial primary key,
  name varchar(50) unique not null
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email varchar(320) unique not null,
  password_hash varchar(100) not null,
  display_name varchar(200),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_roles (
  user_id uuid not null references users(id) on delete cascade,
  role_id int not null references roles(id) on delete cascade,
  primary key (user_id, role_id)
);

insert into roles(name) values ('ROLE_USER') on conflict do nothing;
insert into roles(name) values ('ROLE_ADMIN') on conflict do nothing;
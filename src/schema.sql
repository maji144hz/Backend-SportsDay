create table if not exists faculties (
  id serial primary key,
  name text not null unique,
  color text not null default '#888888'
);
create table if not exists sports (
  id serial primary key,
  name text not null unique,
  starters int not null default 5 check (starters >= 0),
  subs int not null default 3 check (subs >= 0)
);
create table if not exists venues (
  id serial primary key,
  name text not null unique
);
create table if not exists matches (
  id serial primary key,
  sport_id int not null references sports on delete cascade,
  venue_id int references venues on delete set null,
  home_id int not null references faculties on delete cascade,
  away_id int not null references faculties on delete cascade,
  start_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'finished')),
  quarter int not null default 1 check (quarter between 1 and 4),
  scores jsonb not null default '{"home":[0,0,0,0],"away":[0,0,0,0]}',
  predict_open boolean not null default false,
  settled boolean not null default false,
  check (home_id <> away_id)
);
create table if not exists medals (
  sport_id int references sports on delete cascade,
  medal text check (medal in ('gold', 'silver', 'bronze')),
  faculty_id int not null references faculties on delete cascade,
  primary key (sport_id, medal)
);
create table if not exists athletes (
  id serial primary key,
  code uuid not null unique default gen_random_uuid(),
  student_id text not null,
  name text not null,
  faculty_id int not null references faculties on delete cascade,
  sport_id int not null references sports on delete cascade,
  role text not null check (role in ('starter', 'sub')),
  checked_in_at timestamptz,
  unique (student_id, sport_id)
);
create table if not exists players (
  token uuid primary key default gen_random_uuid(),
  nickname text not null unique,
  points int not null default 0
);
create table if not exists predictions (
  match_id int references matches on delete cascade,
  token uuid references players on delete cascade,
  pick text not null check (pick in ('home', 'away', 'draw')),
  primary key (match_id, token)
);

create table if not exists users (
  id serial primary key,
  username text not null unique,
  password_hash text not null,
  role text not null check (role in ('admin', 'referee', 'user')),
  created_at timestamptz not null default now()
);
create table if not exists news (
  id serial primary key,
  title text not null,
  body text not null,
  author_id int references users on delete set null,
  created_at timestamptz not null default now()
);

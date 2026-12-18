-- Execute uma vez no SQL Editor do projeto exclusivo do Sonare.
create schema if not exists sonare;
revoke all on schema sonare from public, anon, authenticated;

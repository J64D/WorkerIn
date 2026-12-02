-- Allow people to describe their gender identity in their own words.
alter table public.profiles drop constraint if exists profiles_gender_check;
update public.profiles set gender = case gender when 'Mulheres' then 'Mulher' when 'Homens' then 'Homem' else gender end where gender in ('Mulheres', 'Homens');
alter table public.profiles add constraint profiles_gender_check check (gender is null or length(gender) <= 60);

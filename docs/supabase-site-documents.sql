create table if not exists public.site_documents (
  key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.touch_site_document_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_site_documents_updated_at on public.site_documents;
create trigger trg_site_documents_updated_at
before update on public.site_documents
for each row
execute function public.touch_site_document_updated_at();
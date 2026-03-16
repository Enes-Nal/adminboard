update public.workspace_settings
set
  workspace_name = case
    when workspace_name = 'ProjectFlow' then 'Internal HQ'
    else workspace_name
  end,
  workspace_url_slug = case
    when workspace_url_slug = 'projectflow' then 'internal-hq'
    else workspace_url_slug
  end;

alter table public.workspace_settings
  alter column workspace_name set default 'Internal HQ';

alter table public.workspace_settings
  alter column workspace_url_slug set default 'internal-hq';

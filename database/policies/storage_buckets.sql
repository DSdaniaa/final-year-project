-- ─────────────────────────────────────────────────────────────
-- Storage Buckets — for skin scans and ingredient images.
-- ⚠️  Run this in the Supabase SQL editor AFTER tables exist.
-- ─────────────────────────────────────────────────────────────

-- Create buckets (idempotent)
insert into storage.buckets (id, name, public)
values
  ('scans',              'scans',              false),
  ('ingredient-images',  'ingredient-images',  false)
on conflict (id) do nothing;

-- Policy: users can only read/write objects in their own folder.
-- Convention: object path is `<user_id>/<filename>`.

drop policy if exists "scans user folder rw" on storage.objects;
create policy "scans user folder rw"
  on storage.objects for all
  using (
    bucket_id = 'scans'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'scans'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "ingredients user folder rw" on storage.objects;
create policy "ingredients user folder rw"
  on storage.objects for all
  using (
    bucket_id = 'ingredient-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'ingredient-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

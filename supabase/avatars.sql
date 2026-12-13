-- ukpoliticshub profile photos. Run once in the Supabase SQL editor.
--
-- A private bucket: nothing in it has a public address. Each reader's photo
-- is kept at <their user id>/avatar.jpg, and the policies below let a
-- signed-in reader read, add, replace and delete only the file in their own
-- folder. The browser shrinks the photo to a 256-pixel square JPEG before it
-- is sent (lib/account.ts), which also drops whatever else the picture file
-- carried, such as where it was taken; the bucket refuses anything else or
-- anything over 512 KB. Closing an account deletes the photo
-- (app/api/account/close/route.ts).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 524288, array['image/jpeg'])
on conflict (id) do nothing;

create policy "Readers read their own photo"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Readers add their own photo"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Readers replace their own photo"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Readers delete their own photo"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

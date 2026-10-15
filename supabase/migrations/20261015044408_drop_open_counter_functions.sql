-- The secret-gated versions (beacon_secret_gate) are live in the app, so the
-- open signatures go: left in place they would still let anyone write counts.
drop function public.record_item_view(uuid, text);
drop function public.record_shop_event(uuid, text, text);

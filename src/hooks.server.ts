import type { Handle } from "@sveltejs/kit";
import { supabaseClient } from "$lib/client/supabaseClient";

export const handle: Handle = async ({ event, resolve }) => {
  const { data: { session } } = await supabaseClient.auth.getSession();
  event.locals.user = session?.user ?? null;

  return resolve(event);
};

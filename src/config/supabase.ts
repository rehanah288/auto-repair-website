/**
 * Supabase project (database + login). Both values are public by design:
 * the publishable key only allows what the database's Row Level Security permits.
 */
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://rvumdceunrvzrfqxahav.supabase.co",
  publishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_O_IX289P-7XyTFmLYp0uPw_R7qpM411",
};

/**
 * Customer online booking (phone login) is shown only when this is "on".
 * Keep it off in production until an SMS company is connected, otherwise customers
 * would never receive their login code. The admin page works either way (email login).
 */
export const onlineBookingEnabled = process.env.NEXT_PUBLIC_ONLINE_BOOKING === "on";

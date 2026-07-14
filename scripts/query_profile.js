const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ypsplpqawhxqhowzzulw.supabase.co';
const supabaseKey = 'sb_publishable_wxTzEjX3LCse2q-K_ta00w_NAyStvLq'; // anon key

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Signing in...");
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'siddiquehuzaifa248@gmail.com',
    password: 'Ar$#!786'
  });

  if (authError) {
    console.error("Auth error:", authError.message);
    return;
  }

  const userId = authData.user.id;
  console.log("Signed in successfully. User ID:", userId);

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileError) {
    console.error("Error fetching profile:", profileError.message);
  } else {
    console.log("Profile Data:", JSON.stringify(profile, null, 2));
  }
}

run();

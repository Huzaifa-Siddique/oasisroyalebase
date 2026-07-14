const { createClient } = require('@supabase/supabase-js');

// Load environment variables if available
const supabaseUrl = 'https://ypsplpqawhxqhowzzulw.supabase.co';
const supabaseKey = 'sb_publishable_wxTzEjX3LCse2q-K_ta00w_NAyStvLq'; // anon key

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error("Error fetching orders:", error);
  } else {
    console.log("Fetched order keys:", data && data.length > 0 ? Object.keys(data[0]) : "No orders found");
  }
}

run();

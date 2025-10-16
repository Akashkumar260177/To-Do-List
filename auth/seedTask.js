import { createClient } from '@supabase/supabase-js';

// Supabase project info
const supabaseUrl = 'https://puwpqapanikmpuvmjqyx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1d3BxYXBhbmlrbXB1dm1qcXl4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTkxNjkzMSwiZXhwIjoyMDc1NDkyOTMxfQ.1tyXgdLdCkqr95W0YLwLo6UCFhOBO-FJ0BNYNIhrKJI'; // <-- your actual service role key
const supabase = createClient(supabaseUrl, supabaseKey);

// User ID of akash6379855@gmail.com
const userId = '56b990a4-c733-45f9-b24e-d83fb00604e4';

async function seedTasks() {
  for (let i = 1; i <= 1000; i++) {
    const taskName = `Task ${i}`;

    const { error } = await supabase
      .from('tasks')
      .insert({ task_name: taskName, user_id: userId });

    if (error) {
      console.error(`❌ Error inserting task ${i}:`, error.message);
    } else {
      console.log(`✅ Task ${i} inserted successfully`);
    }

    // small delay to avoid hitting rate limits
    await new Promise((r) => setTimeout(r, 10));
  }

  console.log('🎉 Finished inserting 1000 tasks!');
}

seedTasks();

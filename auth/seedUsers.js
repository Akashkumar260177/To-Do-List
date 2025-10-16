import { createClient } from '@supabase/supabase-js'

// -------------------- CONFIG --------------------
// Replace with your actual Supabase project URL and Service Role Key
const SUPABASE_URL = 'https://puwpqapanikmpuvmjqyx.supabase.co'
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1d3BxYXBhbmlrbXB1dm1qcXl4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTkxNjkzMSwiZXhwIjoyMDc1NDkyOTMxfQ.1tyXgdLdCkqr95W0YLwLo6UCFhOBO-FJ0BNYNIhrKJI'
// -------------------------------------------------

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

const TOTAL_USERS = 10000
const BATCH_SIZE = 50   // Number of users created in parallel
const DELAY_MS = 50     // Delay between batches to avoid rate limits

// Function to create a single user
async function createUser(email, password) {
  try {
    const { error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    })

    if (error) {
      console.error(`❌ Error creating ${email}:`, error.message)
      return false
    } else {
      console.log(`✅ Created: ${email}`)
      return true
    }
  } catch (err) {
    console.error(`⚠️ Unexpected error for ${email}:`, err.message)
    return false
  }
}

// Sleep utility
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Main function: create users in batches
async function seedUsers() {
  console.log(`🚀 Starting creation of ${TOTAL_USERS} users...`)

  for (let start = 1; start <= TOTAL_USERS; start += BATCH_SIZE) {
    const batchPromises = []

    for (let i = start; i < start + BATCH_SIZE && i <= TOTAL_USERS; i++) {
      const email = `user${i}@example.com`
      const password = 'Test@1234'
      batchPromises.push(createUser(email, password))
    }

    // Run batch in parallel
    await Promise.all(batchPromises)

    // Small delay between batches to avoid rate limits
    await sleep(DELAY_MS)
  }

  console.log(`🎉 Finished creating ${TOTAL_USERS} users!`)
}

// Run the script
seedUsers()

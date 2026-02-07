# 🔑 How to Get Your Supabase Keys

## Step 1: Go to Your Supabase Project Settings
Open this URL in your browser:
https://supabase.com/dashboard/project/edyahvrteuumzbnsgfby/settings/api

## Step 2: Copy the EXACT Keys

You'll see a page with "Project API keys". Copy these EXACTLY:

### Project URL:
```
https://edyahvrteuumzbnsgfby.supabase.co
```

### anon public key:
Look for the key labeled "anon public" - it's a LONG string (200+ characters)
It starts with: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...

**IMPORTANT:** 
- Copy the ENTIRE key (all 200+ characters)
- It should be ONE continuous line
- Do NOT copy the "service_role" key

## Step 3: Update Your .env File

Open: d:\AI_lead\.env

Make it look EXACTLY like this (2 lines only):

```
VITE_SUPABASE_URL=https://edyahvrteuumzbnsgfby.supabase.co
VITE_SUPABASE_ANON_KEY=PASTE_THE_FULL_ANON_KEY_HERE
```

**Replace** `PASTE_THE_FULL_ANON_KEY_HERE` with the actual anon key you copied.

## Step 4: Save and Restart

1. Save the .env file
2. Run: .\start-fresh.bat
3. Open browser to: http://localhost:5173
4. Check console (F12) for the debug output
5. Anon Key Length should be 200-250 characters

## Step 5: Test Signup

Try creating an account:
- Email: test@example.com
- Password: Test123!
- Full Name: Test User
- Organization: Test Org

If you still get 401, the key is still wrong or incomplete!

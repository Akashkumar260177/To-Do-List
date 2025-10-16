<script lang="ts">
  import { supabaseClient } from "$lib/client/supabaseClient";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let username = "";
  let password = "";
  let isRegister = false;
  let errorMsg = "";
  let session: any = null;

  onMount(async () => {
    const { data } = await supabaseClient.auth.getSession();
    session = data.session;
    if (session) goto("/dashboard");
  });

  function toggleForm() {
    isRegister = !isRegister;
    errorMsg = "";
  }

  async function loginGoogle() {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: "http://localhost:5173/dashboard" }
    });
    if (error) errorMsg = error.message;
  }

  
</script>

<div class="auth-container">
  <div class="auth-card">
    <h1>{isRegister ? "Create Account" : "Welcome Back"}</h1>
    <p class="subtitle">{isRegister ? "Register a new account" : "Sign in to continue"}</p>

    {#if errorMsg}
      <div class="error">{errorMsg}</div>
    {/if}

   

    <div class="divider">
     
    </div>

    <button class="btn-google" onclick={loginGoogle}>
      <svg class="google-icon" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
      Sign in with Google
    </button>

  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: 'Inter', sans-serif;
    background: linear-gradient(135deg, #6366f1, #a855f7);
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }

  .auth-container {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
  }

  .auth-card {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(20px);
    border-radius: 16px;
    padding: 2.5rem;
    width: 360px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    text-align: center;
    animation: fadeIn 0.6s ease-in-out;
  }

  h1 {
    color: #1e1e2f;
    margin-bottom: 0.4rem;
    font-size: 1.8rem;
  }

  .subtitle {
    color: #666;
    font-size: 0.95rem;
    margin-bottom: 1.5rem;
  }

  input {
    width: 100%;
    padding: 0.8rem;
    margin-bottom: 1rem;
    border-radius: 10px;
    border: 1px solid #ddd;
    font-size: 1rem;
    transition: border 0.3s;
  }

  input:focus {
    outline: none;
    border: 1px solid #6366f1;
  }

  .btn-primary {
    width: 100%;
    padding: 0.8rem;
    background: #4f46e5;
    color: #fff;
    font-weight: 600;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.3s ease;
  }

  .btn-primary:hover {
    background: #4338ca;
  }

  .divider {
    margin: 1.5rem 0;
    display: flex;
    align-items: center;
    text-align: center;
  }

  .divider span {
    flex-grow: 1;
    border-bottom: 1px solid #ccc;
    position: relative;
  }

  .divider span::before {
    content: "OR";
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(255, 255, 255, 0.9);
    padding: 0 10px;
    color: #666;
  }

  .btn-google {
    width: 100%;
    padding: 0.8rem;
    background: #fff;
    color: #333;
    font-weight: 600;
    border: 1px solid #ddd;
    border-radius: 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    transition: all 0.3s ease;
  }

  .btn-google:hover {
    background: #f1f1f1;
  }

  .google-icon {
    width: 22px;
    height: 22px;
  }

  .toggle {
    margin-top: 1.5rem;
    color: #4f46e5;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.3s ease;
  }

  .toggle:hover {
    color: #4338ca;
  }

  .error {
    background: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fca5a5;
    padding: 0.6rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    font-size: 0.9rem;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>

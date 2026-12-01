"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function LoginPage() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(""); const supabase=createClient(); const {error}=await supabase.auth.signInWithPassword({email,password}); if(error){setError(error.message);setBusy(false);return;} window.location.assign("/dashboard"); }
 return <main className="auth-shell"><Link className="brand" href="/">socialhelp<span>.</span></Link><section className="auth-card"><p className="eyebrow">WELCOME BACK</p><h1>Sign in</h1><p className="auth-copy">Continue to your Socialhelp workspaces.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="primary auth-submit" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form><p className="auth-foot">New to Socialhelp? <Link href="/signup">Create an account</Link></p></section></main>;
}

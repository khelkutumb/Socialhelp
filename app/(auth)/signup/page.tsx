"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function SignupPage() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(""); setMessage(""); const supabase=createClient(); const {data,error}=await supabase.auth.signUp({email,password}); if(error){setError(error.message);setBusy(false);return;} if(data.session){window.location.assign("/dashboard");return;} setMessage("Check your email to confirm your account, then sign in.");setBusy(false); }
 return <main className="auth-shell"><Link className="brand" href="/">socialhelp<span>.</span></Link><section className="auth-card"><p className="eyebrow">GET STARTED</p><h1>Create account</h1><p className="auth-copy">Set up your own organised social workspace.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="form-success" role="status">{message}</p>}<button className="primary auth-submit" disabled={busy}>{busy?"Creating…":"Create account"}</button></form><p className="auth-foot">Already have an account? <Link href="/login">Sign in</Link></p></section></main>;
}

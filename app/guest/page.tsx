"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function GuestPage() {
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function start(){setBusy(true);setError("");const {error}=await createClient().auth.signInAnonymously();if(error){setError(error.message);setBusy(false);return;}window.location.assign("/dashboard");}
 return <main className="auth-shell"><Link className="brand" href="/">socialhelp<span>.</span></Link><section className="auth-card"><p className="eyebrow">TRY SOCIALHELP</p><h1>Continue as guest</h1><p className="auth-copy">Try the workspace without creating an account. Guest activity has lower usage limits and stays tied to this browser session.</p>{error&&<p className="form-error" role="alert">{error}</p>}<button className="primary auth-submit" onClick={start} disabled={busy}>{busy?"Starting…":"Continue as guest"}</button><p className="auth-foot">Already have an account? <Link href="/login">Sign in</Link></p></section></main>;
}

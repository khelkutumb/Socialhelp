import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export default async function DashboardPage() {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:workspaces}=await supabase.from("workspaces").select("id,platform,name,brand_voice").order("platform");
 return <main className="dashboard-shell"><header className="topbar"><Link className="brand" href="/">socialhelp<span>.</span></Link><form action="/auth/signout" method="post"><button className="secondary" type="submit">Sign out</button></form></header><section className="dashboard-head"><p className="eyebrow">YOUR WORKSPACE</p><h1>Good to have you here.</h1><p>Choose a platform to keep its content, voice and plans organised.</p></section><section className="workspace-list">{(workspaces??[]).length===0?<div className="empty-state"><h2>Your workspaces are ready to set up.</h2><p>Platform workspaces will appear here as they are created.</p></div>:(workspaces??[]).map(item=><article className="workspace-card" key={item.id}><span className="platform-dot"/><h2>{item.name}</h2><p>{item.platform}</p></article>)}</section><p className="dashboard-note">Content tools and platform connections are being added in stages. No social account is connected yet.</p></main>;
}

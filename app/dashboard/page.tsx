import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceDashboard from "./workspace-dashboard";
const platforms=["instagram","facebook","x","linkedin","youtube","threads","whatsapp"];
export default async function DashboardPage() {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)redirect("/login");
 const guest=Boolean(user.is_anonymous);
 const identity=guest?{guest_id:user.id}:{owner_id:user.id};
 const ownerField=guest?"guest_id":"owner_id";
 const {data:existing}=await supabase.from("workspaces").select("id,platform,name,brand_voice").eq(ownerField,user.id);
 const current=existing||[]; const missing=platforms.filter(platform=>!current.some(item=>item.platform===platform));
 if(missing.length){await supabase.from("workspaces").insert(missing.map(platform=>({...identity,platform,name:platform[0].toUpperCase()+platform.slice(1)})));}
 const {data:workspaces}=await supabase.from("workspaces").select("id,platform,name,brand_voice").eq(ownerField,user.id).order("platform");
 return <main className="dashboard-shell"><header className="topbar"><Link className="brand" href="/">socialhelp<span>.</span></Link><nav><Link href="/calendar">Calendar</Link><Link href="/templates">Templates</Link></nav><form action="/auth/signout" method="post"><button className="secondary" type="submit">Sign out</button></form></header><WorkspaceDashboard initialWorkspaces={workspaces||[]} guest={guest}/></main>;
}

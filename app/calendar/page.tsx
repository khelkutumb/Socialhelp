import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CalendarBoard from "./calendar-board";
export default async function CalendarPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const guest=Boolean(user.is_anonymous);const field=guest?"guest_id":"owner_id";
 const {data:workspaces}=await supabase.from("workspaces").select("id,platform,name").eq(field,user.id).order("platform");
 const {data:items}=await supabase.from("calendar_items").select("id,workspace_id,title,caption,scheduled_for,status").eq(field,user.id).order("scheduled_for");
 return <main className="dashboard-shell"><header className="topbar"><a className="brand" href="/">socialhelp<span>.</span></a><nav><a href="/dashboard">Studio</a><a href="/templates">Templates</a></nav></header><CalendarBoard workspaces={workspaces||[]} initialItems={items||[]} guest={guest}/></main>;
}

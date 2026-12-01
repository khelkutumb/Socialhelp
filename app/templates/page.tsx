import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TemplatesBoard from "./templates-board";
export default async function TemplatesPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:templates}=await supabase.from("content_templates").select("id,name,tool_key,template,created_at").order("created_at",{ascending:false});
 return <main className="dashboard-shell"><header className="topbar"><a className="brand" href="/">socialhelp<span>.</span></a><nav><a href="/dashboard">Studio</a><a href="/calendar">Calendar</a></nav></header><TemplatesBoard initialTemplates={templates||[]} guest={Boolean(user.is_anonymous)}/></main>;
}

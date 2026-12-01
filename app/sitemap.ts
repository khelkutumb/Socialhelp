import type { MetadataRoute } from "next";
export default function sitemap():MetadataRoute.Sitemap {
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 if(!base)return [];
 return ["","/about","/help","/privacy","/terms","/login","/signup"].map(path=>({url:new URL(path,base).toString(),lastModified:new Date(),changeFrequency:"monthly" as const,priority:path===""?1:0.5}));
}

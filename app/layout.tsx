import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:{default:"Socialhelp — Social content, made simpler",template:"%s | Socialhelp"},description:"Plan, create and manage social media content from one simple workspace." };
export default function RootLayout({children}:{readonly children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }

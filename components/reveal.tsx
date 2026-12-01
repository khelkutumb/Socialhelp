"use client";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function Reveal({children,className,delay=0}:{children:ReactNode;className?:string;delay?:number}) {
  const reduceMotion = useReducedMotion() ?? false;
  return <motion.section
    className={className}
    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
    whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.32, delay, ease: "easeOut" }}
  >{children}</motion.section>;
}

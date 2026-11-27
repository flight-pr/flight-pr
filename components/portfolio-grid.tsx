import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { publishedProjects } from "@/lib/portfolio/server";
import styles from "./portfolio-grid.module.css";

export async function PortfolioGrid({ compact = false }: { compact?: boolean }) {
  const projects = await publishedProjects();
  return (
    <div className={styles.grid}>
      {projects.slice(0, compact ? 4 : undefined).map((project) => (
        <Link href={`/portfolio/${project.slug}`} className={styles.card} key={project.slug}>
          <Image src={project.cover} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" />
          <div className={styles.shade} />
          <div className={styles.meta}>
            <span className={styles.index}>{project.occasion} · {project.images.length} foto</span>
            <h2>{project.title}</h2>
            <span className={styles.open}>Apri album <ArrowUpRight size={17} /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

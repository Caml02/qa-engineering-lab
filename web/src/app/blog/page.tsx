import type { Metadata } from "next";
import { ContentList } from "@/components/content/content-page";
import { getPosts } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes and guides on QA engineering, test automation and this lab.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <ContentList
      title={{ en: "Blog", es: "Blog" }}
      intro={{
        en: "Notes and guides on QA engineering, test automation and how this lab is built.",
        es: "Notas y guías sobre QA, automatización de pruebas y cómo se construye este laboratorio.",
      }}
      items={posts.map((post) => ({
        href: `/blog/${post.slug}/`,
        title: post.title,
        summary: post.excerpt,
        publishedAt: post.publishedAt,
        tags: post.tags,
      }))}
      empty={{
        title: { en: "No posts published yet", es: "Aún no hay publicaciones" },
        description: {
          en: "Posts are written in the lab's CMS and appear here once they are published.",
          es: "Las publicaciones se escriben en el CMS del laboratorio y aparecen aquí cuando se publican.",
        },
      }}
    />
  );
}

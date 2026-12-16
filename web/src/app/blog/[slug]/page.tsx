import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentArticle } from "@/components/content/content-page";
import { getPosts, slugParams } from "@/sanity/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return slugParams(await getPosts());
}

async function find(slug: string) {
  return (await getPosts()).find((post) => post.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await find((await params).slug);
  return post ? { title: post.title.en, description: post.excerpt.en } : {};
}

export default async function PostPage({ params }: Props) {
  const post = await find((await params).slug);
  if (!post) notFound();
  return (
    <ContentArticle
      back={{ href: "/blog/", label: { en: "All posts", es: "Todas las publicaciones" } }}
      title={post.title}
      summary={post.excerpt}
      publishedAt={post.publishedAt}
      tags={post.tags}
      body={post.body}
    />
  );
}

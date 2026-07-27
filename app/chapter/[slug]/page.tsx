import { notFound } from "next/navigation";
import { CourseApp } from "../../course/CourseApp";
import { chapterSlugs } from "../../course/course-data";

export function generateStaticParams() {
  return chapterSlugs.map((slug) => ({ slug }));
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!chapterSlugs.includes(slug)) {
    notFound();
  }

  return <CourseApp initialSlug={slug} />;
}


/** GROQ queries for published content. Each projection matches a schema in ./schemas.ts. */
export const profileQuery = `*[_id == "profile"][0]{name, role, bio, skills, links[]{label, url}}`;

export const caseStudiesQuery = `*[_type == "caseStudy" && defined(slug.current)] | order(publishedAt desc){
  _id, title, "slug": slug.current, summary, body, tools, repoUrl, liveUrl, publishedAt
}`;

export const postsQuery = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
  _id, title, "slug": slug.current, excerpt, body, tags, publishedAt
}`;

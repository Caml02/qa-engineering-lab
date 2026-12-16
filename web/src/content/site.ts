export const site = {
  name: "QA Engineering Lab",
  tagline: "Real tests, real evidence, in one open dashboard.",
  description:
    "An open-source QA Engineering lab: Playwright end-to-end tests, API checks, synthetic monitors and CI evidence, published as a public dashboard.",
  author: "Cristian Morales",
  repoUrl: "https://github.com/Caml02/qa-engineering-lab",
} as const;

export function repoPath(path: string) {
  return `${site.repoUrl}/blob/main/${path.replace(/^\//, "")}`;
}

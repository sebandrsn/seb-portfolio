import { BIO, HOBBIES, JOB } from "@/data/about";
import { EMAIL, GITHUB, LINKEDIN } from "@/data/contact";
import { DESCRIPTION, NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// The whole page as plain Markdown, for AI tools that read llms.txt
// (https://llmstxt.org). Built from the same data as the page.
export function GET() {
  const text = `# ${NAME}

> ${DESCRIPTION}

${BIO}

## What I'm working on

${JOB.title} (${JOB.tags.join(", ")}).

${JOB.description}

## Outside work

${HOBBIES.map((h) => `- ${h.title}: ${h.text}`).join("\n")}

## Contact

- [Website](${SITE_URL}): this portfolio
- [Email](mailto:${EMAIL}): ${EMAIL}
- [GitHub](${GITHUB}): code and side projects
- [LinkedIn](${LINKEDIN}): work history
`;
  return new Response(text, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

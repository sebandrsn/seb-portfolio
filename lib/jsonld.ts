import { EMAIL, GITHUB, LINKEDIN } from "@/data/contact";
import { DESCRIPTION, NAME, SITE_URL } from "@/lib/site";

const PERSON = `${SITE_URL}/#person`;

// Who the page is about, in schema.org terms, for search engines and AI.
// Everything here must also be said on the page itself.
export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#page`,
      url: SITE_URL,
      name: NAME,
      description: DESCRIPTION,
      inLanguage: "en",
      dateModified: new Date().toISOString().slice(0, 10),
      mainEntity: { "@id": PERSON },
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: NAME,
      publisher: { "@id": PERSON },
    },
    {
      "@type": "Person",
      "@id": PERSON,
      name: NAME,
      givenName: "Sebastian",
      familyName: "Andersson",
      alternateName: "sebandrsn",
      url: SITE_URL,
      image: `${SITE_URL}/images/me.jpg`,
      email: `mailto:${EMAIL}`,
      jobTitle: "Full-stack developer",
      description: DESCRIPTION,
      homeLocation: {
        "@type": "Place",
        name: "Östersund, Sweden",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Östersund",
          addressCountry: "SE",
        },
      },
      knowsAbout: [
        "Full-stack development",
        "Node.js",
        "TypeScript",
        "C#",
        ".NET",
        "AI coding agents",
      ],
      sameAs: [GITHUB, LINKEDIN],
    },
  ],
};

/** JSON_LD as script text, with `<` escaped so it can't close the tag. */
export const jsonLdScript = () =>
  JSON.stringify(JSON_LD).replace(/</g, "\\u003c");

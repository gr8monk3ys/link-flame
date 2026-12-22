import { siteConfig } from "@/config/site"
import { getBaseUrl } from "@/lib/url"

/**
 * schema.org JSON-LD for the home page, read by search engines and AI answer
 * engines. Facts only: no ratings, counts or awards the site cannot show.
 * The Person @id is shared with Lorenzo's other sites so engines see one maker.
 */
export const PERSON_ID = "https://lscaturchio.xyz/#person"

export function homeJsonLd() {
  const url = `${getBaseUrl()}/`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: siteConfig.name,
        url,
        publisher: { "@id": `${url}#store` },
      },
      {
        "@type": "Organization",
        "@id": `${url}#store`,
        name: siteConfig.name,
        description: siteConfig.description,
        url,
        logo: `${getBaseUrl()}/android-chrome-512x512.png`,
        founder: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Lorenzo Scaturchio",
        url: "https://lscaturchio.xyz",
        sameAs: ["https://github.com/gr8monk3ys", "https://linkedin.com/in/lorenzo-scaturchio"],
      },
    ],
  }
}

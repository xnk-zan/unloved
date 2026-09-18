const SITE_URL = "https://unloved.cloud";

/**
 * WebSite+SearchAction is the one JSON-LD type Google documents as having a
 * direct effect (the sitelinks search box under the result); Organization
 * just gives it clean entity data. Neither guarantees the Login/Seller
 * Center/Download App-style sitelinks — those are algorithmic.
 */
export default function JsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "UnLoved - Unsoed Preloved",
      url: SITE_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/cari?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "UnLoved",
      alternateName: "Unsoed Preloved",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

import React from "react";
import Head from "@docusaurus/Head";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Hero from "../components/landing/Hero";
import SwapComponent from "../components/landing/SwapComponent";
import ForceBench from "../components/landing/ForceBench";
import ApiIndex from "../components/landing/ApiIndex";
import InstallCommand from "../components/landing/InstallCommand";

const DESCRIPTION =
  "A React component for interactive force-directed graphs. Pass in nodes and links, draw them with your own components, and let d3-force handle layout, drag and zoom.";

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  const url = siteConfig.url + siteConfig.baseUrl;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url}#site`, url, name: siteConfig.title, description: DESCRIPTION },
      {
        "@type": "SoftwareSourceCode",
        name: siteConfig.title,
        description: DESCRIPTION,
        url,
        codeRepository: "https://github.com/somebodyawesome-dev/d3-graph-react",
        sameAs: "https://www.npmjs.com/package/d3-graph-react",
        programmingLanguage: "TypeScript",
        runtimePlatform: "React",
        license: "https://opensource.org/licenses/MIT",
        author: { "@type": "Person", name: "somebodyawesome-dev", url: "https://github.com/somebodyawesome-dev" },
      },
    ],
  };

  return (
    <Layout title="Force-directed graph component for React" description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Head>
      <main>
        <Hero />
        <SwapComponent />
        <ForceBench />
        <ApiIndex />
        <section className="border-0 border-t border-solid border-line">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 lg:px-10 py-20 lg:flex-row lg:items-center lg:justify-between lg:py-24">
            <div>
              <h2 className="dgr-h2">Try it on real data first</h2>
              <p className="dgr-lede mt-4">
                The playground has two datasets and a control for every force. Copy the props when it
                looks right.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link className="dgr-btn dgr-btn--primary" to="/docs/Playground">
                Open the playground
              </Link>
              <InstallCommand />
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}

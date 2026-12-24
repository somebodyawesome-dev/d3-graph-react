import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import type { PrismTheme } from "prism-react-renderer";

/** Uses the site's CSS variables, so one theme covers light and dark. */
const prismTheme: PrismTheme = {
  plain: { color: "var(--dgr-ink)", backgroundColor: "var(--dgr-surface)" },
  styles: [
    { types: ["comment"], style: { color: "var(--dgr-muted)" } },
    { types: ["keyword", "tag", "selector"], style: { color: "var(--dgr-accent)" } },
    { types: ["string", "attr-value", "char"], style: { color: "var(--dgr-teal)" } },
    { types: ["number", "boolean", "constant"], style: { color: "var(--dgr-amber)" } },
    { types: ["punctuation", "operator"], style: { color: "var(--dgr-muted)" } },
    // JSX expressions are nested inside the tag token and would inherit its color
    { types: ["script", "plain-text", "attr-name"], style: { color: "var(--dgr-ink)" } },
  ],
};

const config: Config = {
  title: "d3-graph-react",
  tagline: "Force-directed graphs for React",
  url: "https://somebodyawesome-dev.github.io",
  baseUrl: "/d3-graph-react/",
  onBrokenLinks: "throw",
  favicon: "img/favicon.png",
  organizationName: "somebodyawesome-dev",
  projectName: "d3-graph-react",
  trailingSlash: false,

  themes: [
    [
      "@easyops-cn/docusaurus-search-local",
      { hashed: true, indexBlog: false, searchBarShortcutHint: false },
    ],
  ],

  markdown: {
    mermaid: false,
    hooks: { onBrokenMarkdownLinks: "warn" },
  },

  themeConfig: {
    image: "img/social-card.png",
    metadata: [
      { name: "theme-color", content: "#fafbfc", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#0d0f13", media: "(prefers-color-scheme: dark)" },
      { property: "og:site_name", content: "d3-graph-react" },
      {
        property: "og:image:alt",
        content: "d3-graph-react: force-directed graphs for React, next to a graph of D3's modules",
      },
    ],
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: "d3-graph-react",
      logo: { alt: "", src: "img/mark.svg", srcDark: "img/mark-dark.svg", width: 28, height: 28 },
      items: [
        {
          to: "docs/Introduction",
          label: "Docs",
          position: "left",
          activeBaseRegex: "docs/(Introduction|Installation|QuickStart)",
        },
        { to: "docs/Props/overview", label: "API", position: "left", activeBaseRegex: "docs/Props" },
        { to: "docs/Playground", label: "Playground", position: "left" },
        {
          href: "https://www.npmjs.com/package/d3-graph-react",
          label: "npm",
          position: "right",
          className: "dgr-icon dgr-icon--npm",
        },
        {
          href: "https://github.com/somebodyawesome-dev/d3-graph-react",
          label: "GitHub",
          position: "right",
          className: "dgr-icon dgr-icon--github",
        },
      ],
    },
    footer: {
      links: [
        {
          title: "Documentation",
          items: [
            { label: "Introduction", to: "docs/Introduction" },
            { label: "Installation", to: "docs/Installation" },
            { label: "Quick Start", to: "docs/QuickStart" },
            { label: "API Reference", to: "docs/Props/overview" },
          ],
        },
        {
          title: "Explore",
          items: [
            { label: "Playground", to: "docs/Playground" },
            {
              label: "Changelog",
              href: "https://github.com/somebodyawesome-dev/d3-graph-react/blob/main/package/CHANGELOG.md",
            },
          ],
        },
        {
          title: "Community",
          items: [
            {
              label: "GitHub",
              href: "https://github.com/somebodyawesome-dev/d3-graph-react",
            },
            {
              label: "npm",
              href: "https://www.npmjs.com/package/d3-graph-react",
            },
            {
              label: "Report an issue",
              href: "https://github.com/somebodyawesome-dev/d3-graph-react/issues",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} somebodyawesome-dev. MIT License.`,
    },
    prism: {
      theme: prismTheme,
      darkTheme: prismTheme,
      additionalLanguages: ["bash", "json"],
    },
  } satisfies Preset.ThemeConfig,

  presets: [
    [
      "@docusaurus/preset-classic",
      {
        docs: {
          sidebarPath: require.resolve("./sidebars.ts"),
          breadcrumbs: true,
          editUrl: "https://github.com/somebodyawesome-dev/d3-graph-react/edit/main/site/",
        },
        blog: false,
        sitemap: { ignorePatterns: ["**/search"] },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
      } satisfies Preset.Options,
    ],
  ],
};

export default config;

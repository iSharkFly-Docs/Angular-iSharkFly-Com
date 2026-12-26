import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type DefaultTheme, type LocaleConfig } from 'vitepress';

type GeneratedLocale = {
  label: string;
  base: string;
  sidebar: DefaultTheme.SidebarMulti;
};

const siteFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'generated', 'site.json');
if (!fs.existsSync(siteFile))
  throw new Error('Run "npm run generate" first. The file .vitepress/generated/site.json is missing.');
const site: { locales: Record<string, GeneratedLocale> } = JSON.parse(fs.readFileSync(siteFile, 'utf8'));
const configDir = path.dirname(fileURLToPath(import.meta.url));
// Chinese labels for sidebar pages, keyed by the English text in scripts/nav.json.
const zhSidebarLabels: Record<string, string> = JSON.parse(fs.readFileSync(path.join(configDir, 'zh-sidebar-labels.json'), 'utf8'));
const rootDir = path.resolve(configDir, '..');
const englishSrcDir = path.join(rootDir, 'src');

const EN_PREFIX = '/en';
const FORUM_URL = 'https://www.isharkfly.com/tag/opensearch';
const CONTACT_URL = 'https://www.isharkfly.com/t/opensearch/15530';
const REPO_URL = 'https://github.com/iSharkFly-Docs/opensearch-docs-cn';

// iSharkFly links shown as a dropdown at the end of the nav bar.
function isharkflyNav(zh: boolean): DefaultTheme.NavItem {
  return {
    text: 'iSharkFly',
    items: [
      { text: zh ? 'iSharkFly' : 'iSharkFly', link: FORUM_URL },
      { text: zh ? '文档导航' : 'Docs Portal', link: 'https://docs.isharkfly.com/' },
      { text: zh ? '本站源码' : 'Source Code', link: 'https://src.sharkdat.com/iSharkFly-Docs/OpenSearch-iSharkFly-Com' },
    ],
  };
}

const zhSidebarText: Record<string, string> = {
  'Introduction': '介绍',
  'Essentials': '基础知识',
  'In-depth Guides': '深入指南',
  'Signals': 'Signals',
  'Components': '组件',
  'Templates': '模板',
  'Directives': '指令',
  'Dependency Injection': '依赖注入',
  'Routing': '路由',
  'Forms': '表单',
  'HTTP Client': 'HTTP 客户端',
  'Server-side & hybrid-rendering': '服务端与混合渲染',
  'Testing': '测试',
  'Angular Aria': 'Angular Aria',
  'Internationalization': '国际化',
  'Animations': '动画',
  'Build with AI': '使用 AI 构建',
  'Developer Tools': '开发者工具',
  'Angular CLI': 'Angular CLI',
  'Libraries': '库',
  'DevTools': 'DevTools',
  'Best Practices': '最佳实践',
  'Performance': '性能',
  'Developer Events': '开发者活动',
  'Extended Ecosystem': '扩展生态',
  'Legacy Animations': '旧版动画',
  'Using RxJS with Angular': '在 Angular 中使用 RxJS',
  'Service Workers & PWAs': 'Service Worker 与 PWA',
  'Tutorials': '教程',
  'Reference': '参考',
  'API Reference': 'API 参考',
  'CLI Reference': 'CLI 参考',
  'Error Encyclopedia': '错误百科',
  'Extended Diagnostics': '扩展诊断',
  'Configurations': '配置',
  'Migrations': '迁移',
  'Deferrable views tutorial': '可延迟视图教程',
  'Build your first Angular app': '构建你的第一个 Angular 应用',
  'Welcome to the Angular tutorial': '欢迎学习 Angular 教程',
  'Learn Angular Signal Forms': '学习 Angular 信号表单',
  'Learn Angular signals': '学习 Angular 信号',
};

function enLink(link: string) {
  return link.startsWith('/') ? EN_PREFIX + link : link;
}

function mapSidebar(
  sidebar: DefaultTheme.SidebarMulti,
  mapLink: (link: string) => string,
  mapGroupText: (text: string) => string,
  mapPageText: (text: string) => string = text => text,
): DefaultTheme.SidebarMulti {
  const mapItems = (items: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] => items.map(item => ({
    ...item,
    ...(item.items ? { text: mapGroupText(item.text ?? ''), items: mapItems(item.items) } : { text: mapPageText(item.text ?? '') }),
    ...(item.link ? { link: mapLink(item.link) } : {}),
  }));
  return Object.fromEntries(Object.entries(sidebar).map(([key, value]) => [
    mapLink(key),
    Array.isArray(value) ? mapItems(value) : { ...value, base: mapLink(value.base), items: mapItems(value.items) },
  ]));
}

const zhThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: '本页目录' },
  docFooter: { prev: '上一页', next: '下一页' },
  darkModeSwitchLabel: '外观',
  lightModeSwitchTitle: '切换到浅色模式',
  darkModeSwitchTitle: '切换到深色模式',
  sidebarMenuLabel: '菜单',
  returnToTopLabel: '回到顶部',
  langMenuLabel: '切换语言',
  skipToContentLabel: '跳到正文',
  notFound: {
    title: '页面未找到',
    quote: '你要找的页面不存在，或者已经被移动。',
    linkLabel: '返回首页',
    linkText: '返回首页',
  },
  footer: {
    message: '基于 MIT 许可证发布。',
    copyright: 'Copyright © Google',
  },
};

const zhSearchText = {
  button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
  modal: {
    displayDetails: '显示详细列表',
    resetButtonTitle: '清除查询',
    backButtonTitle: '关闭搜索',
    noResultsText: '没有找到结果',
    footer: {
      selectText: '选择',
      selectKeyAriaLabel: '回车',
      navigateText: '切换',
      navigateUpKeyAriaLabel: '向上',
      navigateDownKeyAriaLabel: '向下',
      closeText: '关闭',
      closeKeyAriaLabel: 'Esc',
    },
  },
};

const zhLocales: LocaleConfig<DefaultTheme.Config> = {};
const enLocales: LocaleConfig<DefaultTheme.Config> = {};

for (const [key, locale] of Object.entries(site.locales)) {
  zhLocales[key] = {
    label: `简体中文`,
    lang: 'zh-CN',
    link: locale.base,
    title: 'Angular',
    description: `Angular 中文文档`,
    themeConfig: {
      ...zhThemeText,
      nav: [
        { text: '文档', link: `${locale.base}overview`, activeMatch: `^${locale.base}(?!tutorials|api/|errors|extended-diagnostics|reference/)` },
        { text: '教程', link: `${locale.base}tutorials`, activeMatch: `^${locale.base}tutorials` },
        { text: '参考', link: `${locale.base}errors`, activeMatch: `^${locale.base}(errors|extended-diagnostics|reference/)` },
        { text: 'API', link: `${locale.base}api/`, activeMatch: `^${locale.base}api/` },
        isharkflyNav(true),
      ],
      sidebar: mapSidebar(
        locale.sidebar,
        link => link,
        text => zhSidebarText[text] ?? text,
        text => zhSidebarLabels[text] ?? text,
      ),
    },
  };

  const enBase = enLink(locale.base);
  enLocales[key === 'root' ? 'en' : `en/${key}`] = {
    label: `English`,
    lang: 'en-US',
    link: enBase,
    title: 'Angular',
    description: `Angular documentation`,
    themeConfig: {
      nav: [
        { text: 'Docs', link: `${enBase}overview`, activeMatch: `^${enBase}(?!tutorials|api/|errors|extended-diagnostics|reference/)` },
        { text: 'Tutorials', link: `${enBase}tutorials`, activeMatch: `^${enBase}tutorials` },
        { text: 'Reference', link: `${enBase}errors`, activeMatch: `^${enBase}(errors|extended-diagnostics|reference/)` },
        { text: 'API', link: `${enBase}api/`, activeMatch: `^${enBase}api/` },
        isharkflyNav(true),
      ],
      sidebar: mapSidebar(locale.sidebar, enLink, text => text),
    },
  };
}

const locales: LocaleConfig<DefaultTheme.Config> = { ...zhLocales };
for (const key of Object.keys(enLocales).sort((a, b) => b.length - a.length))
  locales[key] = enLocales[key];

function listPages(dir: string, rel = ''): string[] {
  if (!fs.existsSync(dir))
    return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const entryRel = rel + entry.name;
    if (entry.isDirectory()) {
      if (!rel && (['zh', 'en', 'public'].includes(entry.name) || site.locales[entry.name]))
        return [];
      return listPages(path.join(dir, entry.name), `${entryRel}/`);
    }
    return entry.name.endsWith('.md') ? [entryRel] : [];
  });
}

const pagesByLanguage = Object.fromEntries(Object.keys(site.locales).map(key => [
  key,
  listPages(key === 'root' ? englishSrcDir : path.join(englishSrcDir, key)),
]));

export default defineConfig({
  srcDir: 'site',
  lang: 'zh-CN',
  title: 'Angular',
  description: 'Angular 中文文档',
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: true,
  locales,
  head: [
    ['link', { rel: 'icon', href: 'https://angular.io/assets/images/favicons/favicon.ico' }],
    // Google Tag Manager
    ['script', {}, `(function (w, d, s, l, i) {
        w[l] = w[l] || [];
        w[l].push({
            'gtm.start':
                new Date().getTime(), event: 'gtm.js'
        });
        var f = d.getElementsByTagName(s)[0],
            j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
        j.async = true;
        j.src =
            'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
        f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-W3NL9V');`],
    // End Google Tag Manager
    // Matomo Tag Manager
    ['script', {}, `var _mtm = window._mtm = window._mtm || [];
    _mtm.push({'mtm.startTime': (new Date().getTime()), 'event': 'mtm.Start'});
    (function() {
      var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
      g.async=true; g.src='https://analytics.sharkdat.com/js/container_yMtZdGlf.js'; s.parentNode.insertBefore(g,s);
    })();`],
    // End Matomo Tag Manager
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    config: md => {
      const defaultCodeInline = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) =>
        defaultCodeInline(tokens, idx, options, env, self).replace(/^<code/, '<code v-pre');
      const defaultText = md.renderer.rules.text!;
      md.renderer.rules.text = (tokens, idx, options, env, self) =>
        defaultText(tokens, idx, options, env, self).replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;');
    },
  },
  themeConfig: {
    logo: 'https://angular.io/assets/images/logos/angular/angular.svg',
    search: {
      provider: 'local',
      options: {
        locales: Object.fromEntries(Object.keys(zhLocales).map(key => [key, { translations: zhSearchText }])),
      },
    },
    outline: { level: [2, 3] },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/angular/angular' },
    ],
    editLink: undefined,
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © Google',
    },
    languageSwitcher: {
      enPrefix: EN_PREFIX,
      pages: pagesByLanguage,
    },
  } as DefaultTheme.Config,
  vite: {
    build: { chunkSizeWarningLimit: 4096 },
    plugins: [
      {
        // 文档工具链安装在 .vitepress/node_modules（独立的 pnpm 项目），不在 site/ 的上级目录里，
        // 页面（site/**/*.md）编译后 import 的 vue / vue/server-renderer 会解析失败。
        // 这里把它们改为从 .vitepress/config.mts 的位置解析，其余处理（含 SSR external）照常由 Vite 完成。
        name: 'resolve-docs-deps-from-vitepress',
        enforce: 'pre',
        resolveId(source, importer, options) {
          if (!importer || importer.includes('/node_modules/') || !/^(vue|vitepress)(\/|$)/.test(source)) return null;
          return this.resolve(source, fileURLToPath(import.meta.url), { ...options, skipSelf: true });
        },
      },
    ],
    resolve: {
      alias: [
        {
          find: /^.*\/VPNavBarTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavBarLanguageSwitcher.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPNavScreenTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavScreenLanguageSwitcher.vue', import.meta.url)),
        },
      ],
    },
  },
});

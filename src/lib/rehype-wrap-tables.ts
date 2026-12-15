export interface HastTextNode {
  type: 'text';
  value: string;
}

export interface HastElementNode {
  type: 'element';
  tagName: string;
  properties?: Record<string, unknown>;
  children: HastNode[];
}

export interface HastParentNode {
  type: string;
  children?: HastNode[];
}

export type HastNode = HastElementNode | HastTextNode | HastParentNode;

export interface RehypeVFileLike {
  history?: readonly string[];
  path?: string;
  fileURL?: URL;
}

export interface SatteriPluginFactoryContext {
  readonly fileURL: URL | undefined;
}

export interface SatteriHastVisitorContext {
  readonly fileURL: URL | undefined;
  parent(node: Readonly<HastNode>): Readonly<HastNode> | undefined;
  wrapNode(node: Readonly<HastNode>, parentNode: HastElementNode): void;
}

export interface SatteriHastTablePlugin {
  name: string;
  element: {
    filter: ['table'];
    visit: (node: Readonly<HastElementNode>, ctx: SatteriHastVisitorContext) => void;
  };
}

function isElementNode(node: HastNode): node is HastElementNode {
  return node.type === 'element' && 'tagName' in node && Array.isArray(node.children);
}

function detectWikiLocale(input?: string | URL): 'es' | 'ca' {
  const raw = input instanceof URL ? input.pathname : typeof input === 'string' ? input : '';
  const normalized = raw.replace(/\\/g, '/');
  return /(?:^|\/)ca(?:\/|$)/i.test(normalized) ? 'ca' : 'es';
}

function hasClassName(node: HastElementNode, className: string): boolean {
  const value = node.properties?.className;
  if (Array.isArray(value)) {
    return value.includes(className);
  }
  if (typeof value === 'string') {
    return value.split(/\s+/).includes(className);
  }
  return false;
}

function buildTableWrapperLabel(lang: 'es' | 'ca', index: number): string {
  return lang === 'ca' ? `Taula comparativa ${index}` : `Tabla comparativa ${index}`;
}

function createTableWrapperElement(label: string, children: HastNode[] = []): HastElementNode {
  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['iluro-table-wrap'],
      tabIndex: 0,
      role: 'region',
      'aria-label': label,
    },
    children,
  };
}

/**
 * Sätteri HAST plugin factory for Astro 7's native Markdown processor (`config.markdown.processor`),
 * wrapping each `<table>` in a keyboard-focusable scrollable region with a unique localized label.
 */
export function satteriWrapTablesPlugin(
  factoryCtx: SatteriPluginFactoryContext,
): SatteriHastTablePlugin {
  const lang = detectWikiLocale(factoryCtx.fileURL);
  let tableIndex = 0;

  return {
    name: 'iluro-wrap-tables',
    element: {
      filter: ['table'],
      visit(node, ctx) {
        const parent = ctx.parent(node);
        if (parent && isElementNode(parent) && hasClassName(parent, 'iluro-table-wrap')) {
          return;
        }
        tableIndex += 1;
        const resolvedLang = ctx.fileURL ? detectWikiLocale(ctx.fileURL) : lang;
        ctx.wrapNode(
          node,
          createTableWrapperElement(buildTableWrapperLabel(resolvedLang, tableIndex)),
        );
      },
    },
  };
}

/**
 * Generic HAST/Rehype table-wrapping transformer wrapping every `<table>` inside
 * `<div class="iluro-table-wrap" tabindex="0" role="region" aria-label="...">`.
 */
export function rehypeWrapTables(): (tree: HastNode, file?: RehypeVFileLike) => void {
  return (tree: HastNode, file?: RehypeVFileLike) => {
    const lang = detectWikiLocale(file?.fileURL ?? file?.history?.[0] ?? file?.path);
    let tableIndex = 0;

    function visit(node: HastNode): void {
      if (!('children' in node) || !Array.isArray(node.children)) {
        return;
      }

      if (isElementNode(node) && hasClassName(node, 'iluro-table-wrap')) {
        return;
      }

      node.children = node.children.map((child) => {
        visit(child);
        if (isElementNode(child) && child.tagName === 'table') {
          tableIndex += 1;
          return createTableWrapperElement(buildTableWrapperLabel(lang, tableIndex), [child]);
        }
        return child;
      });
    }

    visit(tree);
  };
}

import { visit } from 'unist-util-visit';

const SITE_HOSTS = new Set(['hotmoney.blog.br']);

// Hosts de afiliado confirmado: recebem sponsored mesmo quando o markdown
// nao permite declarar rel no link, como nos links com imagem.
const AFFILIATE_HOSTS = new Set(['go.hotmart.com']);

function hostOf(href) {
  if (!href.startsWith('http://') && !href.startsWith('https://')) {
    return null;
  }
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function normalizeRel(rel) {
  if (!rel) return [];
  const raw = Array.isArray(rel) ? rel.join(' ') : String(rel);
  return raw.split(/\s+/).map((token) => token.trim().toLowerCase()).filter(Boolean);
}

/**
 * Links externos no corpo dos posts: respeita a marcacao do autor
 * (sponsored, nofollow e ugc sao preservados), marca hosts de afiliado
 * confirmado como sponsored e garante noopener. Link editorial comum
 * continua dofollow, sem nofollow forcado.
 */
export function rehypeExternalDofollow() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a') return;
      const href = node.properties?.href;
      if (typeof href !== 'string') return;
      const host = hostOf(href);
      if (!host || SITE_HOSTS.has(host)) return;

      const rel = new Set(normalizeRel(node.properties.rel));
      if (AFFILIATE_HOSTS.has(host)) rel.add('sponsored');
      rel.add('noopener');
      node.properties.rel = [...rel].join(' ');
    });
  };
}

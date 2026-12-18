// Tiny DOM helpers. They only use createElement, setAttribute and textContent,
// which YouTube's Trusted Types policy allows. Never add innerHTML here.
import { createElement as createIcon, type IconNode } from 'lucide';

type Attrs = Record<string, string | number | boolean | null | undefined>;
type Child = Node | string | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    el.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    el.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return el;
}

export function icon(node: IconNode, size = 20): SVGElement {
  const svg = createIcon(node, {
    width: size,
    height: size,
    'stroke-width': 2,
    'aria-hidden': 'true',
    focusable: 'false',
  });
  return svg;
}

/** Swaps the single icon inside a button. */
export function setIcon(button: HTMLElement, node: IconNode, size = 20): void {
  button.querySelector('svg')?.remove();
  button.prepend(icon(node, size));
}

export function iconButton(label: string, node: IconNode, extra: Attrs = {}, size = 20): HTMLButtonElement {
  const button = h('button', { type: 'button', 'aria-label': label, title: label, ...extra });
  button.append(icon(node, size));
  return button;
}

// Unico ponto que cria elementos: texto sempre via textContent, nunca innerHTML,
// entao nenhum dado do JSON pode virar HTML ou script.
export function el(tag, { className, text, attrs = {}, dataset = {} } = {}, children = []) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  for (const [name, value] of Object.entries(attrs)) {
    if (value === null || value === undefined) continue
    // aria-* precisa do texto true/false; nos atributos booleanos do HTML, false = ausente
    if (name.startsWith('aria-')) node.setAttribute(name, String(value))
    else if (value !== false) node.setAttribute(name, value === true ? '' : String(value))
  }
  Object.assign(node.dataset, dataset)
  node.append(...children.filter(Boolean))
  return node
}

const SVG_NS = 'http://www.w3.org/2000/svg'

export function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'icon')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(SVG_NS, 'use')
  use.setAttribute('href', `#i-${name}`)
  svg.append(use)
  return svg
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatCurrency = (value) => currency.format(value)

// Busca sem depender de acento nem de maiusculas: "agua" encontra "Água".
export const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const toCents = (value) => Math.round(value * 100)

export const plural = (n, singular, pluralForm) => `${n} ${n === 1 ? singular : pluralForm}`

import { formatCurrency } from './formatCurrency'

// Intl usa espaco nao separavel entre "R$" e o valor
const normalize = (s: string) => s.replace(/\s/g, ' ')

describe('formatCurrency', () => {
  it.each([
    [24.9, 'R$ 24,90'],
    [0, 'R$ 0,00'],
    [1234.5, 'R$ 1.234,50'],
  ])('formata %d como %s', (value, expected) => {
    expect(normalize(formatCurrency(value))).toBe(expected)
  })
})

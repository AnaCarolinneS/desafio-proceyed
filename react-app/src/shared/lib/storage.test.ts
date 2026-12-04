import { z } from 'zod'
import { readStorage, writeStorage } from './storage'

const schema = z.object({ n: z.number() })

describe('storage', () => {
  it('lê o que foi gravado quando passa no schema', () => {
    writeStorage('k', { n: 1 })
    expect(readStorage('k', schema)).toEqual({ n: 1 })
  })

  it('descarta dado inválido ou JSON corrompido', () => {
    localStorage.setItem('k', JSON.stringify({ n: 'um' }))
    expect(readStorage('k', schema)).toBeNull()
    expect(localStorage.getItem('k')).toBeNull()

    localStorage.setItem('k', '{quebrado')
    expect(readStorage('k', schema)).toBeNull()
  })
})

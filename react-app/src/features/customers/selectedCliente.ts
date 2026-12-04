import { z } from 'zod'
import { readStorage, removeStorage, writeStorage } from '../../shared/lib/storage'

// Guarda so o id: os dados pessoais ficam na API e sao buscados quando preciso.
const KEY = 'proceyed:cliente-id'
const idSchema = z.number().int().positive()

export const readSelectedClienteId = () => readStorage(KEY, idSchema)
export const saveSelectedClienteId = (id: number) => writeStorage(KEY, id)
export const clearSelectedClienteId = () => removeStorage(KEY)

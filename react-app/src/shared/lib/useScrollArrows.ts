import { useCallback, useEffect, useState } from 'react'

/**
 * Faixas com rolagem horizontal: as setas indicam que ha mais conteudo ao lado
 * e somem quando a lista chega na ponta (ou quando tudo ja cabe na tela).
 * `conteudo` muda quando os itens mudam, para medir de novo.
 */
export function useScrollArrows<T extends HTMLElement>(conteudo: unknown) {
  // Elemento em estado (callback ref): mede assim que a lista aparece no DOM
  const [el, setEl] = useState<T | null>(null)
  const [pontas, setPontas] = useState({ inicio: true, fim: true })

  const medir = useCallback(() => {
    if (!el) return
    setPontas({
      inicio: el.scrollLeft <= 1,
      fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    })
  }, [el])

  useEffect(() => {
    // Proximo quadro: mede com o layout ja aplicado
    const frame = requestAnimationFrame(medir)
    window.addEventListener('resize', medir)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', medir)
    }
  }, [medir, conteudo])

  const rolar = useCallback(
    (direcao: 1 | -1) => {
      el?.scrollBy({ left: direcao * el.clientWidth * 0.8, behavior: 'smooth' })
    },
    [el],
  )

  return { lista: el, setLista: setEl, ...pontas, medir, rolar }
}

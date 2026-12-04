import { Bike, Clock, Timer } from 'lucide-react'
import { RESTAURANT_NAME } from '../../app/layouts/DeliveryLayout'
import { Logo } from '../../shared/ui/Logo'
import styles from './StoreHero.module.css'

// Informacoes fixas do restaurante ficticio. "Entrega gratis" bate com o
// checkout, que nao cobra taxa: o total e so a soma dos itens.
const INFOS = [
  { icon: Clock, texto: 'Todos os dias, 11h às 23h' },
  { icon: Timer, texto: '30–45 min' },
  { icon: Bike, texto: 'Entrega grátis' },
]

export function StoreHero() {
  return (
    <section className={styles.hero} aria-labelledby="loja-nome">
      <img
        className={styles.capa}
        src={`${import.meta.env.BASE_URL}images/produtos/moqueca-banana.webp`}
        alt=""
        width={640}
        height={480}
      />
      <div className={styles.corpo}>
        <Logo size="lg" className={styles.logo} />
        <div className={styles.titulo}>
          <h1 id="loja-nome">{RESTAURANT_NAME}</h1>
          <p>Comida caseira, feita na hora.</p>
        </div>
        <ul className={styles.infos}>
          {INFOS.map(({ icon: Icon, texto }) => (
            <li key={texto}>
              <Icon size={16} aria-hidden="true" />
              {texto}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

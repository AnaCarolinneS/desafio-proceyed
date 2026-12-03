import { Skeleton } from '../../shared/ui/Skeleton'
import styles from './ProductCard.module.css'

export function ProductCardSkeleton() {
  return (
    <div className={styles.card}>
      <div className={styles.body}>
        <Skeleton width="30%" height="0.75rem" />
        <Skeleton width="80%" height="1.1rem" />
        <Skeleton height="0.85rem" />
        <Skeleton width="60%" height="0.85rem" />
        <div className={styles.footer}>
          <Skeleton width="5rem" height="1.4rem" />
        </div>
      </div>
      <div className={styles.media}>
        <Skeleton width="100%" height="100%" radius="0" />
      </div>
    </div>
  )
}

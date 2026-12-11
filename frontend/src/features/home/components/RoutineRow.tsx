// RoutineRow: one routine in the Home screen's "On watch" list.

import { Icon } from '../../../components/icons/Icon';
import { fmtUSD } from '../../../lib/ui/format';
import styles from './RoutineRow.module.css';

interface RoutineRowProps {
  routine: {
    id: number;
    title: string;
    schedule: string;
    next: string;
    cost: number;
  };
}

export function RoutineRow({ routine: w }: RoutineRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.icon}>
        <Icon name="repeat" size={17} />
      </span>
      <div className={styles.text}>
        <div className={styles.title}>{w.title}</div>
        <div className={styles.detail}>
          {w.schedule} · next {w.next}
        </div>
      </div>
      <span className={styles.cost}>{fmtUSD(w.cost)}/run</span>
    </div>
  );
}

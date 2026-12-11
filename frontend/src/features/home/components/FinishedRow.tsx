// FinishedRow: one task in the Home screen's "Finished recently" list.

import { Icon } from '../../../components/icons/Icon';
import { fmtUSD } from '../../../lib/ui/format';
import styles from './FinishedRow.module.css';

interface FinishedRowProps {
  item: {
    id: number;
    title: string;
    note: string;
    when: string;
    cost: number;
  };
}

export function FinishedRow({ item: f }: FinishedRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.icon}>
        <Icon name="circle-check" size={17} />
      </span>
      <div className={styles.text}>
        <div className={styles.title}>{f.title}</div>
        <div className={styles.detail}>
          {f.note} · {f.when}
        </div>
      </div>
      <span className={styles.cost}>{fmtUSD(f.cost)}</span>
    </div>
  );
}

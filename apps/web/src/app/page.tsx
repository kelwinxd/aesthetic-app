import { APP_NAME } from '@aesthetic/core';

import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>{APP_NAME}</h1>
        <p>
          Edite <code>apps/web/src/app/page.tsx</code> para começar.
        </p>
      </main>
    </div>
  );
}

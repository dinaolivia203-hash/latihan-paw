import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <h2>{nama}</h2>
      <p>
        {kode} &middot; {sks} SKS
      </p>
    </article>
  );
}

import Link from "next/link";

export default function KartuItem({ item }) {
  const { id, judul } = item;
  return (
    <article className="kartu">
      <h3>
        <Link href={`/koleksi/${id}`}>{judul}</Link>
      </h3>
    </article>
  );
}

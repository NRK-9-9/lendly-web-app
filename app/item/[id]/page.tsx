import dynamic from 'next/dynamic';

const ItemClient = dynamic(() => import('../../../components/ItemClient'), { ssr: false });

export default function ItemPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return (
    <section>
      <ItemClient id={id} />
    </section>
  );
}
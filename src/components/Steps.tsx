/** What someone is about to do, in order, before they start. */
export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-6 max-w-[56ch] list-decimal space-y-2 ps-6 text-lead marker:font-bold">
      {items.map((item) => <li key={item} className="ps-2">{item}</li>)}
    </ol>
  );
}

import Card from '../../components/ui/Card.jsx';

const faqs = [
  {
    q: 'Which eBook file formats are supported on KitabGhar?',
    a: 'KitabGhar supports PDF, EPUB, and MOBI uploads and downloads, with sample previews and protected full-edition downloads.',
  },
  {
    q: 'How are paid purchases and subscriptions verified?',
    a: 'All transactions are verified server-side via our payment adapter architecture before personal library access or subscription entitlements are granted. Card details are never stored.',
  },
  {
    q: 'Can authors and publishers upload multiple books at once?',
    a: 'Yes. Authorized authors, publishers, and administrators can upload individual multi-format files as well as bulk CSV metadata imports.',
  },
  {
    q: 'How does the institutional library system stay separate from retail purchases?',
    a: 'Physical library circulation (study books, journals, magazines, due dates, renewals, fines, and bills) operates in a dedicated institutional workflow isolated from storefront purchases.',
  },
];

export function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <h1 className="font-editorial text-4xl font-bold text-ink dark:text-white">Frequently Asked Questions</h1>
        <p className="text-sm text-ink-muted dark:text-slate-400">
          Everything you need to know about reading, publishing, and subscriptions on KitabGhar.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((item) => (
          <Card key={item.q} className="space-y-2">
            <h2 className="font-editorial text-xl font-semibold text-ink dark:text-white">{item.q}</h2>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-slate-300">{item.a}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default FaqPage;

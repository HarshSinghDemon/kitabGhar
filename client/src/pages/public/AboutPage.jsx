import { BookOpen, Building2, ShieldCheck } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">About KitabGhar</h1>
        <p className="font-reading text-base leading-relaxed text-ink-muted">
          KitabGhar is a unified digital bookstore, eBook management platform, and institutional reading infrastructure
          designed around calm editorial reading experiences and rock-solid engineering standards.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="space-y-2">
          <BookOpen className="h-5 w-5 text-accent" />
          <h2 className="font-editorial text-xl font-medium text-ink">Multi-Format Publishing</h2>
          <p className="text-sm text-ink-muted">
            Supports PDF, EPUB, and MOBI editions with SHA-256 integrity checks and protected download authorization.
          </p>
        </Card>
        <Card className="space-y-2">
          <Building2 className="h-5 w-5 text-accent" />
          <h2 className="font-editorial text-xl font-medium text-ink">For Authors &amp; Institutions</h2>
          <p className="text-sm text-ink-muted">
            Dedicated studios for independent authors and publishing houses alongside campus library workflows.
          </p>
        </Card>
        <Card className="space-y-2">
          <ShieldCheck className="h-5 w-5 text-sage" />
          <h2 className="font-editorial text-xl font-medium text-ink">Privacy &amp; Security</h2>
          <p className="text-sm text-ink-muted">
            HTTP-only session cookies, bcrypt password hashing, role-based access control, and server-side payment verification.
          </p>
        </Card>
      </div>
    </div>
  );
}

export default AboutPage;

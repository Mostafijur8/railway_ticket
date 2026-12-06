import { AdminShell, AdminHeading } from '@/components/admin-shell';
import { CircleAlert, LockKeyhole } from 'lucide-react';
export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <AdminHeading
        title="Settings"
        description="Privileged settings are not editable until the backend provides an authorized settings API."
        eyebrow="SUPER ADMIN"
      />
      
      <section className="admin-empty-state">
        <LockKeyhole size={22} />
        <h2>Settings are read only</h2>
        <p>
          No configuration values are exposed in the browser. Environment secrets remain on the
          server.
        </p>
      </section>
      <p className="admin-data-note">
        <CircleAlert size={13} /> A Super Admin account is required for this area.
      </p>
    </AdminShell>
  );
}

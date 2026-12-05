'use client';

import { Printer } from 'lucide-react';

export function PrintButton() {
  return <button className="ui-button ui-button-green ui-button-md print-ticket" type="button" onClick={() => window.print()}><Printer size={15} /> Print ticket</button>;
}

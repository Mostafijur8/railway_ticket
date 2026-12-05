import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields({
    user: {
      phone: { type: 'string', required: true },
      role: { type: 'string', required: false, input: false },
      status: { type: 'string', required: false, input: false },
    },
  })],
});

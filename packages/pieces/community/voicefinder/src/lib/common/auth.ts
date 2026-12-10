import { PieceAuth } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderClient } from './client';

const markdownDescription = `
Follow these steps to get your API key:
1. Sign in at [voicefinder.io](https://voicefinder.io).
2. Open the [developer portal](https://voicefinder.io/en/developers) and create an API key.
3. Copy the key (it starts with \`vf_\`) and paste it here.
`;

export const voicefinderAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: markdownDescription,
  required: true,
  validate: async ({ auth }) => {
    try {
      await voicefinderClient.request({ apiKey: auth, method: HttpMethod.GET, path: '/user' });
      return { valid: true };
    } catch (error) {
      return { valid: false, error: 'Invalid API key.' };
    }
  },
});

import { createPiece, PieceCategory } from '@activepieces/pieces-framework';
import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { voicefinderAuth } from './lib/common/auth';
import { VOICEFINDER_BASE_URL } from './lib/common/client';
import { textToSpeech } from './lib/actions/text-to-speech';
import { listVoices } from './lib/actions/list-voices';
import { getBalance } from './lib/actions/get-balance';

export const voicefinder = createPiece({
  displayName: 'Voicefinder',
  description:
    'Realistic AI text to speech with the Voyager 1 model: 800+ voices in 68 languages, emotion tags, sound effects and studio-quality audio.',
  auth: voicefinderAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://voicefinder.io/vf-icon.png',
  authors: ['voicefinder-io'],
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [
    textToSpeech,
    listVoices,
    getBalance,
    createCustomApiCallAction({
      auth: voicefinderAuth,
      baseUrl: () => VOICEFINDER_BASE_URL,
      authMapping: async (auth) => ({
        'x-api-key': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});

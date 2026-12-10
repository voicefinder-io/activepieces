import { Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from './auth';
import { voicefinderClient } from './client';

async function fetchVoiceOptions({ apiKey }: { apiKey: string }): Promise<VoiceOption[]> {
  const options: VoiceOption[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_VOICE_PAGES; page++) {
    const response = await voicefinderClient.request<VoicesPage>({
      apiKey,
      method: HttpMethod.GET,
      path: '/voices',
      queryParams: { page_size: 100, next_page_token: pageToken },
    });
    options.push(
      ...response.voices.map((voice) => ({
        label: voice.language ? `${voice.name} (${voice.language})` : voice.name,
        value: voice.voice_id,
      })),
    );
    if (!response.has_more || !response.next_page_token) break;
    pageToken = response.next_page_token;
  }
  return options;
}

const MAX_VOICE_PAGES = 20;

export const voicefinderProps = {
  voiceId: Property.Dropdown({
    auth: voicefinderAuth,
    displayName: 'Voice',
    description: 'The voice that reads the text. Use List Voices to filter the catalog by language, gender or age.',
    required: true,
    refreshers: [],
    options: async ({ auth }) => {
      if (!auth) {
        return { disabled: true, options: [], placeholder: 'Connect your Voicefinder account first' };
      }
      const options = await fetchVoiceOptions({ apiKey: auth.secret_text });
      return { disabled: false, options };
    },
  }),
};

type VoiceOption = { label: string; value: string };

type VoicesPage = {
  voices: { voice_id: string; name: string; language: string | null }[];
  has_more: boolean;
  next_page_token?: string | null;
};

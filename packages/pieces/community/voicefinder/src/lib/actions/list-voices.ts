import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from '../common/auth';
import { voicefinderClient } from '../common/client';

export const listVoices = createAction({
  auth: voicefinderAuth,
  name: 'list_voices',
  displayName: 'List Voices',
  description: 'Lists the Voicefinder voice catalog, with optional filters.',
  classification: 'SEARCH',
  audience: 'both',
  aiMetadata: {
    description:
      'Lists Voicefinder voices (voice_id, name, language, gender, age range, styles and preview URL), optionally filtered by name, language, gender or age. Use it to find a voice_id for Text to Speech. Results are paginated: pass next_page_token from the previous page to get the next one. Read-only and idempotent.',
    idempotent: true,
  },
  props: {
    search: Property.ShortText({
      displayName: 'Search',
      description: 'Filters by voice name (partial match).',
      required: false,
    }),
    language: Property.ShortText({
      displayName: 'Language',
      description: 'Main language of the voice, e.g. en, es, de.',
      required: false,
    }),
    gender: Property.StaticDropdown({
      displayName: 'Gender',
      required: false,
      options: {
        options: [
          { label: 'Female', value: 'female' },
          { label: 'Male', value: 'male' },
          { label: 'Neutral', value: 'neutral' },
        ],
      },
    }),
    age: Property.StaticDropdown({
      displayName: 'Age',
      required: false,
      options: {
        options: [
          { label: 'Young', value: 'young' },
          { label: 'Middle-aged', value: 'middle_aged' },
          { label: 'Old', value: 'old' },
          { label: 'Child', value: 'child' },
        ],
      },
    }),
    pageSize: Property.Number({
      displayName: 'Page Size',
      description: 'Voices per page, from 1 to 100. Defaults to 20.',
      required: false,
    }),
    nextPageToken: Property.ShortText({
      displayName: 'Next Page Token',
      description: 'The next_page_token returned by the previous page.',
      required: false,
    }),
  },
  async run({ auth, propsValue }) {
    return voicefinderClient.request({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: '/voices',
      queryParams: {
        search: propsValue.search,
        language: propsValue.language,
        gender: propsValue.gender,
        age: propsValue.age,
        page_size: propsValue.pageSize ?? 20,
        next_page_token: propsValue.nextPageToken,
      },
    });
  },
});

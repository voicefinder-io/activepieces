import { createAction, Property } from '@activepieces/pieces-framework';
import { voicefinderAuth } from '../common/auth';
import { voicefinderClient } from '../common/client';
import { voicefinderProps } from '../common/props';

export const textToSpeech = createAction({
  auth: voicefinderAuth,
  name: 'text_to_speech',
  displayName: 'Text to Speech',
  description: 'Converts text into a realistic MP3 or WAV voice-over with a Voicefinder voice.',
  classification: 'WRITE',
  audience: 'both',
  aiMetadata: {
    description:
      'Generates spoken audio from text with a Voicefinder voice (Voyager 1 model). Requires the text and a voice ID (use List Voices to find one). Returns the audio as a file. Spends characters from the account balance; each call creates a new take and is not idempotent.',
    idempotent: false,
  },
  props: {
    voiceId: voicefinderProps.voiceId,
    text: Property.LongText({
      displayName: 'Text',
      description:
        'Up to 10,000 characters. Supports performance tags such as [cheerful] or [whispers], pauses such as [pause:0.5] and sound effects such as [doorbell].',
      required: true,
    }),
    language: Property.ShortText({
      displayName: 'Language',
      description:
        'Language of the text as an ISO 639-1 code (en, es, de, pt-BR…). Detected from the text when empty; set it whenever you know it.',
      required: false,
    }),
    outputFormat: Property.StaticDropdown({
      displayName: 'Output Format',
      required: false,
      defaultValue: 'mp3',
      options: {
        options: [
          { label: 'MP3', value: 'mp3' },
          { label: 'WAV', value: 'wav' },
        ],
      },
    }),
    direction: Property.LongText({
      displayName: 'Direction',
      description:
        'Optional direction in plain words, like you would give a voice actor, e.g. "warm customer-service read, unhurried". It is not read aloud or charged.',
      required: false,
    }),
    speed: Property.Number({
      displayName: 'Speed',
      description: 'Between 0.85 and 1.25. Defaults to 1.',
      required: false,
    }),
    emotionIntensity: Property.Number({
      displayName: 'Emotion Intensity',
      description:
        'How strongly emotion tags such as [excited] or [sad] come through: 1 is natural, 3 marked, 6 maximum.',
      required: false,
    }),
    seed: Property.Number({
      displayName: 'Seed',
      description: 'Integer to repeat a take: the same text, voice and settings with the same seed give the same take.',
      required: false,
    }),
  },
  async run({ auth, propsValue, files }) {
    const outputFormat = propsValue.outputFormat ?? 'mp3';
    const body = voicefinderClient.compact({
      values: {
        text: propsValue.text,
        language: propsValue.language,
        output_format: outputFormat,
        direction: propsValue.direction,
        voice_settings: propsValue.speed ? { speed: propsValue.speed } : undefined,
        emotion_intensity: propsValue.emotionIntensity,
        seed: propsValue.seed,
      },
    });
    const audio = await voicefinderClient.download({
      apiKey: auth.secret_text,
      path: `/text-to-speech/${encodeURIComponent(propsValue.voiceId)}`,
      body,
    });
    const extension = voicefinderClient.extensionFor({ contentType: audio.contentType });
    const file = await files.write({
      fileName: `voicefinder-${propsValue.voiceId}.${extension === 'bin' ? outputFormat : extension}`,
      data: audio.data,
    });
    return {
      file,
      contentType: audio.contentType,
      requestId: audio.requestId,
    };
  },
});

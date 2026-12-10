import { createAction } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from '../common/auth';
import { voicefinderClient } from '../common/client';

export const getBalance = createAction({
  auth: voicefinderAuth,
  name: 'get_balance',
  displayName: 'Get Balance',
  description: 'Returns the characters left in your account and your active plan.',
  classification: 'READ',
  audience: 'both',
  aiMetadata: {
    description:
      'Returns the remaining characters of the Voicefinder account, when they reset, and the active subscription plan. Use it before long generations to check the balance. Read-only and idempotent.',
    idempotent: true,
  },
  props: {},
  async run({ auth }) {
    const user = await voicefinderClient.request<UserResponse>({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: '/user',
    });
    return {
      charactersRemaining: user.credits?.characters_remaining ?? 0,
      charactersResetAt: user.credits?.characters_reset_at ?? null,
      subscription: user.subscription ?? null,
    };
  },
});

type UserResponse = {
  subscription?: { plan: string; status: string; current_period_end: string | null } | null;
  credits?: { characters_remaining: number; characters_reset_at: string | null } | null;
};

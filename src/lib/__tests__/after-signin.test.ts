import { describe, expect, it } from 'vitest';
import { safeReturnPath, signInErrorMessage } from '../after-signin';

describe('sign-in return destination', () => {
  it('returns a same-site account path', () => {
    expect(safeReturnPath('/account')).toBe('/account');
  });
  it('never sends a signed-in user to another site', () => {
    for (const path of ['https://other.test', '//other.test', '/\\other.test', '', null]) {
      expect(safeReturnPath(path)).toBeNull();
    }
  });
  it('explains a connection error instead of showing failed to fetch', () => {
    expect(signInErrorMessage(new Error('Failed to fetch'), 'Sign-in failed')).toContain("couldn't reach the sign-in service");
    expect(signInErrorMessage(new Error('Invalid login credentials'), '')).toBe('Invalid login credentials');
  });
});

import { expect, type Page } from '@playwright/test';
import { generateTotpCode } from '../../lib/mfa';

export async function completePasswordVerifiedMfaSetup(page: Page, password: string) {
  const setupUri = page.getByLabel('Authenticator setup URI');
  const priorUri = (await setupUri.count()) > 0 ? await setupUri.inputValue() : null;
  await page.getByLabel('Current password').fill(password);
  await page.getByRole('button', { name: /Generate (?:a different )?setup secret/ }).click();
  if (priorUri !== null) await expect(setupUri).not.toHaveValue(priorUri);
  await expect(setupUri).toBeVisible();
  const uri = await setupUri.inputValue();
  const secret = new URL(uri).searchParams.get('secret');
  expect(secret).toBeTruthy();
  await page.getByLabel('6-digit authenticator code').fill(generateTotpCode(secret!));
  await page.getByRole('button', { name: 'Confirm MFA' }).click();
  return secret!;
}

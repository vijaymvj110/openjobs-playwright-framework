import { Locator, Page } from '@playwright/test';

export class OpenJobsPage {
  readonly page: Page;
  readonly browseJobsTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.browseJobsTitle = page.getByRole('button', { name: 'Browse Jobs' }).first();
  }

  async goto() {
    await this.page.goto('https://work.openjobs.ai/');
    await this.page.waitForLoadState('networkidle');
  }

  async loginWithAuthLink(authLink: string) {
    await this.page.goto(authLink);
    await this.page.waitForLoadState('networkidle');
  }

  async handleResumeUploadConsent(resumePath: string) {
    const consentPopup = this.page.locator('text=Resume Upload');
    if (!(await consentPopup.isVisible({ timeout: 5000 }).catch(() => false))) {
      return;
    }

    const fileInput = this.page.locator('input[type="file"]');
    await fileInput.setInputFiles(resumePath);

    const consentCheckbox = this.page.locator('input[type="checkbox"]');
    if (await consentCheckbox.isVisible().catch(() => false)) {
      await consentCheckbox.check();
    }

    const continueButton = this.page.getByRole('button', { name: /continue|upload/i });
    await continueButton.click();

    const closeButton = this.page.getByRole('button', { name: /close|ok|got it|dismiss/i });
    if (await closeButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await closeButton.click();
    }

    await this.page.waitForLoadState('networkidle');
  }
}

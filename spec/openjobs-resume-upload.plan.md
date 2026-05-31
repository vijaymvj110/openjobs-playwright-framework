# OpenJobs Resume Upload Plan

## Application Overview

Playwright test plan for OpenJobs resume-upload consent flow. Includes Page Object (`tests/pageobjects/OpenJobsPage.ts`) and test class (`tests/resume-upload.spec.ts`) templates. Tests launch Chrome (Playwright chromium with Chrome channel), navigate to the app, use the provided Firebase auth link to sign in, handle the optional Resume Upload Consent popup by uploading a local PDF, accepting consent, and closing follow-up popups. Assumptions: fresh browser state for 'new user' flow; the local resume file exists at `C:\Users\Lenovo\Downloads\Stockholm-Resume-Template-Simple.pdf` (use without `file://` prefix).

Page object template (TypeScript + Playwright):

```ts
// tests/pageobjects/OpenJobsPage.ts
import { Page } from '@playwright/test';

export class OpenJobsPage {
  readonly page: Page;
  constructor(page: Page) { this.page = page; }

  async goto() { await this.page.goto('https://work.openjobs.ai/'); }

  async loginWithAuthLink(authLink: string) { await this.page.goto(authLink); }

  async uploadResumeIfConsentPopup(filePath: string) {
    // Wait for consent popup (timeout small so test continues if not present)
    const popup = this.page.locator('text=Resume Upload');
    if (await popup.first().isVisible().catch(() => false)) {
      const fileInput = this.page.locator('input[type="file"]');
      await fileInput.setInputFiles(filePath);
      const checkbox = this.page.locator('input[type="checkbox"]');
      if (await checkbox.isVisible().catch(() => false)) await checkbox.check();
      const continueBtn = this.page.getByRole('button', { name: /continue|upload/i });
      await continueBtn.click();
      // Handle follow-up popup if present
      const followUpClose = this.page.getByRole('button', { name: /close|ok|got it/i });
      if (await followUpClose.isVisible().catch(() => false)) await followUpClose.click();
    }
  }

  async isBrowseJobsVisible() {
    return this.page.locator('text=Browse Jobs').isVisible();
  }
}
```

Test class template (TypeScript + Playwright test):

```ts
// tests/resume-upload.spec.ts
import { test, expect } from '@playwright/test';
import { OpenJobsPage } from './pageobjects/OpenJobsPage';

// Run tests in Chrome
test.use({ browserName: 'chromium', channel: 'chrome' });

const AUTH_LINK = 'https://openjobs-pro.firebaseapp.com/__/auth/action?apiKey=AIzaSyDCGP3gEaeSlP-VoHcT_pNRlUdymAt3ipw&mode=signIn&oobCode=KsH_Mx8vEOYApK-wpeL4LTjTSd4iAaOi9svcScIDj0YAAAGefvI-ng&continueUrl=https://work.openjobs.ai/find-jobs?email%3Dfs23k@wshu.net&lang=en';
const RESUME_PATH = 'C:\\Users\\Lenovo\\Downloads\\Stockholm-Resume-Template-Simple.pdf';

test('New user: resume upload consent flow', async ({ page }) => {
  const openJobs = new OpenJobsPage(page);
  await openJobs.goto();
  await openJobs.loginWithAuthLink(AUTH_LINK);
  await openJobs.uploadResumeIfConsentPopup(RESUME_PATH);
  // Final assertion: landed on Browse Jobs or jobs listing
  await expect(await openJobs.isBrowseJobsVisible()).toBeTruthy();
});
```

Notes:
- Use the absolute Windows path for `setInputFiles` (no `file://`).
- Locators use text/role heuristics; adjust selectors to match the app if needed.
- The plan includes a separate test for returning users (no popup).

## Test Scenarios

### 1. Resume Upload Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. New user resume upload consent flow

**File:** `tests/resume-upload.spec.ts`

**Steps:**
  1. Launch Chrome (Playwright chromium with Chrome channel) and open https://work.openjobs.ai/
    - expect: Application loads (home page visible)
  2. Navigate to the Firebase auth link to sign in with the provided token
    - expect: Sign-in completes and the app redirects back to OpenJobs URL
  3. If Resume Upload Consent popup appears, upload the resume using path C:\Users\Lenovo\Downloads\Stockholm-Resume-Template-Simple.pdf
    - expect: File is attached to the file input in the popup
  4. Check the consent checkbox and click the Continue/Upload button
    - expect: Consent is accepted and upload process begins/completes
  5. When a follow-up popup appears, close it
    - expect: Follow-up popup is dismissed
  6. Verify the page lands on the Browse Jobs / jobs listing screen
    - expect: Browse Jobs is visible; test passes if true

#### 1.2. Returning user lands on Browse Jobs

**File:** `tests/returning-user-browse.spec.ts`

**Steps:**
  1. Launch Chrome and open https://work.openjobs.ai/
    - expect: Home page loads
  2. Navigate via the auth link to sign in (same link as above)
    - expect: User is authenticated and redirected
  3. Verify no resume consent popup appears and the app lands on Browse Jobs
    - expect: Browse Jobs screen is visible; no upload popup present

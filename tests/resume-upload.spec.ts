import { test, expect } from '@playwright/test';
import { OpenJobsPage } from './pageobjects/OpenJobsPage';

const AUTH_LINK =
  'https://openjobs-pro.firebaseapp.com/__/auth/action?apiKey=AIzaSyDCGP3gEaeSlP-VoHcT_pNRlUdymAt3ipw&mode=signIn&oobCode=XIW5tT11UVc7iImToOjaUDz0yvAod6jRc8rAKvvuPDQAAAGefsCrSg&continueUrl=https://work.openjobs.ai/find-jobs?email%3Dfs23k@wshu.net&lang=en';
const RESUME_PATH = 'C:\\Users\\Lenovo\\Downloads\\Stockholm-Resume-Template-Simple.pdf';

test.describe('OpenJobs resume upload flow', () => {
  test('should log in with one-time auth link and handle resume upload consent', async ({ page }) => {
    const openJobs = new OpenJobsPage(page);

    // 1. Navigate to the public app entry point.
    await openJobs.goto();

    // 2. Sign in using the one-time Firebase auth link.
    await openJobs.loginWithAuthLink(AUTH_LINK);

    // 3. If the Resume Upload Consent popup appears, upload the resume and accept consent.
    await openJobs.handleResumeUploadConsent(RESUME_PATH);

    // 4. Verify that the user lands on the Browse Jobs screen.
    await expect(openJobs.browseJobsTitle).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';

test.describe('Projects List Page', () => {
  test('should show the login page to unauthenticated users', async ({ page }) => {
    await page.goto('d/pg/project-list');

    // The server forwards to the login page, so the URL stays d/pg/project-list
    await expect(page).toHaveURL(/d\/pg\/project-list/);
    await expect(page).toHaveTitle('Limelight - User Login');
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
    await expect(page.locator('#main_container_below_logo')).toBeVisible();
  });
});

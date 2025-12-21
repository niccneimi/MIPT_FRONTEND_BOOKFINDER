import { test, expect } from '@playwright/test';

test.describe('Список для чтения', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[type="text"]', 'Test User');
    await page.fill('input[type="email"]', `test${Date.now()}@test.com`);
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await page.waitForURL('/', { timeout: 5000 });
  });

  test('пользователь может добавить книгу в список для чтения', async ({ page }) => {
    await page.goto('/');
    
    await page.waitForLoadState('networkidle');
    
    await page.fill('[data-testid="search-input"]', 'гарри поттер');
    await page.click('[data-testid="search-button"]');

    await page.waitForFunction(
      () => {
        const loading = document.querySelector('[data-testid="book-list-loading"]');
        const cards = document.querySelectorAll('[data-testid="book-card"]');
        const error = document.querySelector('[class*="error"]');
        const empty = document.querySelector('[data-testid="book-list-empty"]');
        return !loading || cards.length > 0 || error !== null || empty !== null;
      },
      { timeout: 20000 }
    );

    const errorElement = await page.locator('[class*="error"]').first();
    if (await errorElement.isVisible().catch(() => false)) {
      const errorText = await errorElement.textContent();
      throw new Error(`Ошибка при поиске: ${errorText}. Убедитесь, что backend запущен и база данных заполнена.`);
    }

    const emptyElement = await page.locator('[data-testid="book-list-empty"]').first();
    const isEmpty = await emptyElement.isVisible().catch(() => false);
    
    if (isEmpty) {
      await page.fill('[data-testid="search-input"]', 'книга');
      await page.click('[data-testid="search-button"]');
      
      await page.waitForFunction(
        () => {
          const loading = document.querySelector('[data-testid="book-list-loading"]');
          const cards = document.querySelectorAll('[data-testid="book-card"]');
          const error = document.querySelector('[class*="error"]');
          const empty = document.querySelector('[data-testid="book-list-empty"]');
          return !loading || cards.length > 0 || error !== null || empty !== null;
        },
        { timeout: 20000 }
      );
      
      const emptyElement2 = await page.locator('[data-testid="book-list-empty"]').first();
      if (await emptyElement2.isVisible().catch(() => false)) {
        test.skip(true, 'База данных пуста. Запустите: cd backend && npm run import:books');
      }
    }

    await page.waitForSelector('[data-testid="book-card"]', { timeout: 5000 });
    await page.click('[data-testid="book-card"]:first-child');

    await page.waitForSelector('[data-testid="add-to-reading-list-button"]', { timeout: 5000 });
    await page.click('[data-testid="add-to-reading-list-button"]');

    await page.waitForSelector('.notification, [class*="notification"]', { timeout: 3000 }).catch(() => {});

    await page.goto('/reading-list');

    await expect(page.locator('h1:has-text("Мой список для чтения")')).toBeVisible();
    const bookCount = await page.locator('.book-item, [class*="item"], [class*="BookItem"]').count();
    expect(bookCount).toBeGreaterThan(0);
  });
});


import { test, expect } from '@playwright/test';

test.describe('Поиск книг', () => {
  test('пользователь может найти книгу по названию', async ({ page }) => {
    await page.goto('/');
    
    await page.waitForLoadState('domcontentloaded');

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

    await page.waitForSelector('[data-testid="book-card"]', {
      timeout: 5000,
    });

    const results = await page.locator('[data-testid="book-card"]').count();
    expect(results).toBeGreaterThan(0);
  });

  test('пользователь может перейти на страницу книги', async ({ page }) => {
    await page.goto('/');
    
    await page.waitForLoadState('domcontentloaded');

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

    // Ждем результатов и кликаем на первую книгу
    await page.waitForSelector('[data-testid="book-card"]', { timeout: 5000 });
    await page.click('[data-testid="book-card"]:first-child');

    // Проверяем, что мы на странице книги
    await expect(page).toHaveURL(/\/book\/\d+/);
    await expect(page.locator('h1')).toBeVisible();
  });
});


import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('should display the homepage correctly', async ({ page }) => {
    await page.goto('/')

    // Check that the main heading is visible
    await expect(page.getByRole('heading', { name: /streamline your/i })).toBeVisible()

    // Check that the hero description is present
    await expect(page.getByText(/replace google forms with a comprehensive platform/i)).toBeVisible()

    // Check that the login button is present
    await expect(page.getByRole('link', { name: /login with discord/i })).toBeVisible()

    // Check that the view operations button is present
    await expect(page.getByRole('link', { name: /view operations/i })).toBeVisible()

    // Check that the features section is present
    await expect(page.getByText(/smart role assignment/i)).toBeVisible()
    await expect(page.getByText(/discord integration/i)).toBeVisible()
    await expect(page.getByText(/operation analytics/i)).toBeVisible()
  })

  test('should have correct navigation links', async ({ page }) => {
    await page.goto('/')

    // Check login link
    const loginLink = page.getByRole('link', { name: /login with discord/i })
    await expect(loginLink).toHaveAttribute('href', '/login')

    // Check operations link
    const operationsLink = page.getByRole('link', { name: /view operations/i })
    await expect(operationsLink).toHaveAttribute('href', '/operations')

    // Check footer links
    await expect(page.getByRole('link', { name: /privacy/i })).toHaveAttribute('href', '/privacy')
    await expect(page.getByRole('link', { name: /terms/i })).toHaveAttribute('href', '/terms')
    await expect(page.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact')
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    // Check that main content is still visible on mobile
    await expect(page.getByRole('heading', { name: /foxhole operations manager/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /streamline your/i })).toBeVisible()

    // Check that buttons are accessible on mobile
    await expect(page.getByRole('link', { name: /login with discord/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /view operations/i })).toBeVisible()
  })

  test('should have correct page title and meta', async ({ page }) => {
    await page.goto('/')

    // Check page title
    await expect(page).toHaveTitle('Foxhole Operations Manager')

    // Check meta description
    const metaDescription = page.locator('meta[name="description"]')
    await expect(metaDescription).toHaveAttribute('content', 'Multi-clan operation management platform for Foxhole regiments')
  })

  test('should have accessible content', async ({ page }) => {
    await page.goto('/')

    // Check that main navigation has proper roles
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()

    // Check that buttons have proper accessible names
    await expect(page.getByRole('link', { name: /login with discord/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /view operations/i })).toBeVisible()

    // Check that headings have proper hierarchy
    const h1Elements = page.locator('h1')
    await expect(h1Elements).toHaveCount(2) // One in header, one in hero
  })
})
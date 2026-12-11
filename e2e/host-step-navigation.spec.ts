import { expect, test } from '@playwright/test'

for (const kit of ['html', 'mui']) {
  test(`A11Y-FORM-24 ${kit}: respondent navigation keeps focus and announces the new step`, async ({
    page,
  }) => {
    await page.goto(`/step-host.html?kit=${kit}`)
    const host = page.locator('#host')
    const firstStep = host.locator('[data-fs-type="Step"]').filter({ hasText: 'Step 1' })
    const next = firstStep.getByRole('button', { name: 'Next', exact: true })
    const status = host.locator('[data-fs-step-status]')
    await expect(next).toBeVisible()

    // Observe the existing node, not another region inserted with the replacement Step.
    const initialStatus = (await status.count()) === 1 ? await status.elementHandle() : null
    await next.press('Enter')

    const secondStep = host.locator('[data-fs-type="Step"]').filter({ hasText: 'Step 2' })
    await expect(secondStep).toBeFocused()
    await expect(status).toHaveText('Step 2')
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(status).toHaveAttribute('aria-atomic', 'true')
    await page.keyboard.press('Tab')
    await expect(
      secondStep.getByRole('button', { name: 'Add Experience', exact: true }),
    ).toBeFocused()
    expect(await status.evaluate((node, previous) => node === previous, initialStatus)).toBe(true)

    await secondStep.getByRole('button', { name: 'Back', exact: true }).press('Enter')
    await expect(firstStep).toBeFocused()
    await expect(status).toHaveText('Step 1')
    expect(await status.evaluate((node, previous) => node === previous, initialStatus)).toBe(true)
    await initialStatus?.dispose()
  })

  test(`${kit}: a host-driven step change preserves host focus`, async ({ page }) => {
    await page.goto(`/step-host.html?kit=${kit}`)
    const hostButton = page.getByRole('button', { name: 'Host: show Experience' })
    await hostButton.press('Enter')
    await expect(
      page.locator('[data-fs-type="Step"]').getByText('Step 2', { exact: true }),
    ).toBeVisible()
    await expect(hostButton).toBeFocused()
  })
}

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = ["/", "/portfolio/", "/reviews/", "/consultation/", "/privacy/"];
const appOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4321").origin;

for (const route of routes) {
  test(`${route} renders without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      const sourceUrl = message.location().url;
      if (message.type() === "error" && sourceUrl && new URL(sourceUrl).origin === appOrigin) {
        errors.push(message.text());
      }
    });

    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test(`${route} has no critical accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) =>
      ["critical", "serious"].includes(violation.impact ?? ""),
    );
    expect(serious).toEqual([]);
  });
}

test("header keeps the main links visible and groups the remodeling pages", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const mobileToggle = page.getByRole("button", { name: /navigation menu/ });
  const navigation = page.getByRole("navigation", { name: "Primary navigation" });

  if (isMobile) {
    await expect(navigation).toBeHidden();
    await mobileToggle.click();
  } else {
    await expect(mobileToggle).toBeHidden();
  }

  await expect(navigation.locator("a:visible, summary:visible")).toHaveText([
    "Remodeling",
    "Portfolio",
    "Reviews",
    ...(isMobile ? ["Home"] : []),
    "Call",
    "Email",
    "Request Consultation",
  ]);

  const remodeling = navigation.locator("details");
  const remodelingToggle = remodeling.locator("summary", { hasText: "Remodeling" });
  await remodelingToggle.focus();
  await page.keyboard.press("Enter");
  await expect(remodeling.getByRole("link")).toHaveText([
    "Kitchen Remodeling",
    "Bathroom Remodeling",
    "Surfaces & Custom Details",
  ]);
  await expect(remodeling.getByRole("link", { name: "Kitchen Remodeling" })).toHaveAttribute(
    "href",
    "/kitchen-remodeling/",
  );
  await expect(remodeling.getByRole("link", { name: "Bathroom Remodeling" })).toHaveAttribute(
    "href",
    "/bathroom-remodeling/",
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(remodeling.getByRole("link")).toHaveCount(0);
  await expect(remodelingToggle).toBeFocused();
  await expect(navigation).toBeVisible();

  if (isMobile) {
    await page.keyboard.press("Escape");
    await expect(navigation).toBeHidden();
    await expect(mobileToggle).toBeFocused();
    await mobileToggle.click();
  }

  await remodelingToggle.click();
  await remodeling.getByRole("link", { name: "Surfaces & Custom Details" }).click();
  await expect(page).toHaveURL(/\/surfaces-custom-details\/$/);
  await expect(
    page.getByRole("heading", { name: "Surfaces & Custom Details", level: 1 }),
  ).toBeVisible();
});

test("portfolio carousels support controls and keyboard navigation", async ({ page }) => {
  await page.goto("/portfolio/");
  const carousels = page.locator("[data-carousel]");
  const carouselCount = await carousels.count();
  expect(carouselCount).toBeGreaterThan(0);

  for (let index = 0; index < carouselCount; index += 1) {
    const carousel = carousels.nth(index);
    await expect(carousel).toBeVisible();

    const imageCount = await carousel.locator("[data-slide]").count();
    expect(imageCount).toBeGreaterThan(0);

    const status = carousel.locator("[data-status]");
    await expect(status).toHaveText(`Image 1 of ${imageCount}`);

    await carousel.getByRole("button", { name: "Next image" }).click();
    await expect(status).toHaveText(`Image ${(1 % imageCount) + 1} of ${imageCount}`);

    await carousel.focus();
    await page.keyboard.press("ArrowRight");
    await expect(status).toHaveText(`Image ${(2 % imageCount) + 1} of ${imageCount}`);
  }
});

test("portfolio lightbox opens, navigates, and closes with Escape", async ({ page }) => {
  await page.goto("/portfolio/");
  await page
    .getByRole("button", { name: /View larger image:/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Next image" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("home transformations expand and keep the portfolio CTA below the gallery", async ({
  page,
}) => {
  await page.goto("/");
  const gallery = page.locator(".work-grid");
  const cta = page.getByRole("link", { name: "View Full Portfolio" });
  const galleryBox = await gallery.boundingBox();
  const ctaBox = await cta.boundingBox();

  expect(galleryBox).not.toBeNull();
  expect(ctaBox).not.toBeNull();
  expect(ctaBox!.y).toBeGreaterThanOrEqual(galleryBox!.y + galleryBox!.height);

  const imageTriggers = gallery.locator("[data-lightbox-trigger]");
  expect(await imageTriggers.count()).toBeGreaterThan(0);
  await imageTriggers.first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("consultation embeds the public Google Form with a new-tab fallback", async ({ page }) => {
  await page.goto("/consultation/");
  const form = page.locator("[data-consultation-form]");
  await expect(form).toBeVisible();
  await expect(form).toHaveAttribute(
    "src",
    "https://docs.google.com/forms/d/e/1FAIpQLSeIOdQ7yBXXF4cjz1Uho1y_eYURkfL9d4JOyzwnyCp24Cl_rA/viewform?embedded=true",
  );
  await expect(page.getByRole("link", { name: /Open form in a new tab/ })).toHaveAttribute(
    "href",
    "https://docs.google.com/forms/d/e/1FAIpQLSeIOdQ7yBXXF4cjz1Uho1y_eYURkfL9d4JOyzwnyCp24Cl_rA/viewform?usp=send_form",
  );
});

test("legacy routes point visitors to their replacement pages", async ({ request }) => {
  const response = await request.get("/blank/");
  expect(response.ok()).toBeTruthy();
  expect(await response.text()).toContain(
    '<link rel="canonical" href="https://egremodelingexperts.com/reviews/">',
  );
});

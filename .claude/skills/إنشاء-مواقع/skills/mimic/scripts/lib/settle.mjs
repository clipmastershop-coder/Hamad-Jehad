// The same resting state for the reference and the build: fonts in, every scroll reveal played,
// back at the top, entrance motion finished. Without it a screenshot lands mid-animation.
export async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await document.fonts.ready;
    const step = Math.max(innerHeight / 2, document.documentElement.scrollHeight / 40);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo({ top: y, behavior: 'instant' }); await wait(80) }
    scrollTo({ top: 0, behavior: 'instant' });
    const ending = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}));
    await Promise.race([Promise.all(ending), wait(3000)]);
    await wait(1200);
  });
}

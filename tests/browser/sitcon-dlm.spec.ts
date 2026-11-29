import { test, expect } from '@playwright/test';

test('root query link opens the deck and survives reload', async ({page}) => {
  await page.goto('/?deck=sitcon-dlm&start=1');
  const slide=page.locator('.page-incoming .dlm-slide');
  await expect(slide).toHaveAttribute('data-slide-id','S01');
  await page.reload();
  await expect(slide).toHaveAttribute('data-slide-id','S01');
});

test('S04 completes AR before revealing the diffusion trajectory, including in reverse', async ({page}) => {
  await page.goto('/sitcon-dlm?start=1');
  await expect(page.locator('.page-incoming .dlm-slide')).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('o');
  await page.locator('[data-target="S04"]').click();
  const slide=page.locator('.page-incoming .dlm-slide');
  const sentence=slide.locator('.v2-paradigm-sentence');
  const frame=slide.locator('.v2-frame');
  for (const text of ['The','The cat','The cat sat','The cat sat on','The cat sat on the','The cat sat on the mat']) {
    await expect(sentence).toContainText(text);
    await expect(frame).toHaveAttribute('data-phase','waiting');
    await expect(frame.locator('img[data-visible="true"]')).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
  }
  for (const n of [0,5,10,15,20,25,30]) {
    await expect(sentence).toHaveText('The cat sat on the mat');
    await expect(frame.locator('img[data-visible="true"]')).toHaveAttribute('alt',new RegExp(`after ${n} DDIM steps`));
    if(n!==30) await page.keyboard.press('ArrowRight');
  }
  for (let i=0;i<7;i++) await page.keyboard.press('ArrowLeft');
  await expect(slide).toHaveAttribute('data-step','5');
  await expect(frame).toHaveAttribute('data-phase','waiting');
  await expect(sentence).toHaveText('The cat sat on the mat');
});

test('SITCON steps are reversible and direct navigation restores the chosen slide', async ({page}) => {
  await page.goto('/sitcon-dlm');
  const slide=page.locator('.page-incoming .dlm-slide');
  await expect(slide).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('ArrowRight');
  await expect(slide).toHaveAttribute('data-slide-id','S02');
  await page.keyboard.press('ArrowRight');
  await expect(slide).toHaveAttribute('data-step','1');
  await expect(slide.locator('.dlm-token.active')).toHaveText('The');
  await page.keyboard.press('ArrowLeft');
  await expect(slide).toHaveAttribute('data-step','0');
  await page.keyboard.press('o');
  await page.locator('[data-target="S37"]').click();
  await expect(slide).toHaveAttribute('data-slide-id','S37');
  await page.keyboard.press('ArrowRight');
  await expect(slide).toHaveAttribute('data-step','1');
  await page.reload();
  await expect(slide).toHaveAttribute('data-slide-id','S37');
  await expect(slide).toHaveAttribute('data-step','1');
});

test('representative pages fit the stage', async ({page}) => {
  await page.goto('/sitcon-dlm');
  for (const id of ['S01','S02','S16','S20','S29','S38','S46']) {
    if (id !== 'S01') { await page.keyboard.press('o'); await page.locator(`[data-target="${id}"]`).click(); }
    const slide=page.locator('.page-incoming .dlm-slide');
    await expect(slide).toHaveAttribute('data-slide-id',id);
    await slide.screenshot({path:`test-results/sitcon-${id}.png`});
    const overflow=await slide.evaluate(el=>({width:el.scrollWidth, height:el.scrollHeight, clientWidth:el.clientWidth, clientHeight:el.clientHeight}));
    expect(overflow.width).toBeLessThanOrEqual(overflow.clientWidth);
    expect(overflow.height).toBeLessThanOrEqual(overflow.clientHeight);
  }
});

test('attention and KV cache dimensions follow the teaching steps', async ({page}) => {
  await page.goto('/sitcon-dlm?start=1');
  await expect(page.locator('.page-incoming .dlm-slide')).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('o');
  await page.locator('[data-target="S13"]').click();
  const slide=page.locator('.page-incoming .dlm-slide');
  await expect(slide.getByRole('img',{name:'Q, 4 rows by 3 columns'})).toBeVisible();
  await expect(slide.getByRole('img',{name:'K, 4 rows by 3 columns'})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(slide.getByRole('img',{name:'K^{\\mathsf T}, 3 rows by 4 columns'})).toBeVisible();
  await expect(slide.locator('[data-shared="attn-k-cell-3"]')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(slide.getByRole('img',{name:'S, 4 rows by 4 columns'})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(slide.locator('.dlm-matrix-grid .masked')).toHaveCount(6);
  await page.keyboard.press('o');
  await page.locator('[data-target="S16"]').click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slide.getByRole('img',{name:'q, 1 rows by 3 columns'})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(slide.getByRole('img',{name:'K, 5 rows by 3 columns'})).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(slide.getByRole('img',{name:'K, 4 rows by 3 columns'})).toBeVisible();
});

test('diffusion steps display distinct captured model frames', async ({page}) => {
  await page.goto('/sitcon-dlm?start=1');
  await expect(page.locator('.page-incoming .dlm-slide')).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('o');await page.locator('[data-target="S09"]').click();
  const slide=page.locator('.page-incoming .dlm-slide');
  const picture=slide.locator('.dlm-picture img[data-visible="true"]');
  await expect(picture).toBeVisible();
  await expect.poll(()=>picture.evaluate(image=>(image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth>0)).toBe(true);
  await expect(picture).toHaveAttribute('alt',/after 0 DDIM steps/);
  const first=await picture.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(picture).toHaveAttribute('alt',/after 5 DDIM steps/);
  expect(await picture.getAttribute('src')).not.toBe(first);
  await page.keyboard.press('ArrowLeft');
  await expect(picture).toHaveAttribute('alt',/after 0 DDIM steps/);
});

test.describe('motion enabled', () => {
  test.use({reducedMotion:'no-preference'});
  test('rapid reversal preserves a valid authored state', async ({page}) => {
    await page.goto('/sitcon-dlm?start=1');
    const slide=page.locator('.page-incoming .dlm-slide');
    await expect(slide).toHaveAttribute('data-slide-id','S01');
    await page.keyboard.press('o');await page.locator('[data-target="S13"]').click();
    await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowLeft');
    await expect(slide).toHaveAttribute('data-step','1');
    await expect(slide.getByRole('img',{name:'K^{\\mathsf T}, 3 rows by 4 columns'})).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(slide.getByRole('img',{name:'K, 4 rows by 3 columns'})).toBeVisible();
  });
  test('cache append keeps tensor cell identities during forward and reverse navigation', async ({page}) => {
    await page.goto('/sitcon-dlm?start=1');
    const slide=page.locator('.page-incoming .dlm-slide');
    await expect(slide).toHaveAttribute('data-slide-id','S01');
    for (const [id,identity] of [['S16','cache-k-0'],['S39','block-k-0']]) {
      await page.keyboard.press('o'); await page.locator(`[data-target="${id}"]`).click();
      await page.keyboard.press('ArrowRight');
      if(id==='S16') {
        await expect(slide.locator('[data-shared="prefix-k-0"]')).toHaveCount(1);
        expect(await slide.locator('[data-shared="prefix-k-0"]').evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
      }
      await page.keyboard.press('ArrowRight');
      await expect(slide.locator(`[data-shared="${identity}"]`)).toHaveCount(1);
      await page.keyboard.press('ArrowRight');
      await expect(slide.locator(`[data-shared="${identity}"]`)).toHaveCount(1);
      expect(await slide.locator(`[data-shared="${identity}"]`).evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
      await page.keyboard.press('ArrowLeft');
      await expect(slide).toHaveAttribute('data-step','2');
      await expect(slide.locator(`[data-shared="${identity}"]`)).toHaveCount(1);
    }
  });
  test('cover fluid morph runs once and settles', async ({page}) => {
    await page.goto('/sitcon-dlm?start=1');
    const path=page.locator('.page-incoming .dlm-fluid path');
    await expect(path).toBeVisible();
    const duration=await path.evaluate(el=>el.getAnimations().map(a=>a.effect?.getTiming()));
    expect(duration.some(t=>t?.duration===3000 && t.iterations===1)).toBe(true);
    await expect.poll(()=>path.evaluate(el=>el.getAnimations().every(a=>a.playState==='finished')), {timeout:6000}).toBe(true);
  });
  test('slides switch directly while mask cells keep step transitions', async ({page}) => {
    await page.goto('/sitcon-dlm?start=1');
    const slide=page.locator('.page-incoming .dlm-slide');
    await expect(slide).toHaveAttribute('data-slide-id','S01');
    await page.keyboard.press('o'); await page.locator('[data-target="S14"]').click();
    await expect(slide.locator('[data-shared="mask-cell-0"]')).toHaveCount(1);
    await page.keyboard.press('o'); await page.locator('[data-target="S32"]').click();
    await expect(slide).toHaveAttribute('data-slide-id','S32');
    await expect(slide.locator('[data-shared="mask-cell-0"]')).toHaveCount(1);
    await expect(page.locator('.page-outgoing')).toHaveCount(0);
    expect(await slide.locator('[data-shared="mask-cell-0"]').evaluate(el=>el.getAnimations().length)).toBe(0);
    await page.keyboard.press('ArrowRight');
    await expect(slide).toHaveAttribute('data-step','1');
  });
});

test('appendix and references precede the final Thank you slide', async ({page}) => {
  await page.goto('/sitcon-dlm?start=1');
  const slide=page.locator('.page-incoming .dlm-slide');
  await expect(slide).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('o'); await page.locator('[data-target="appendix-title"]').click();
  await expect(slide.getByRole('heading',{name:'Appendix'})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(slide).toHaveAttribute('data-slide-id','A01');
  await page.keyboard.press('o'); await page.locator('[data-target="refs"]').click();
  await expect(slide).toHaveAttribute('data-slide-id','refs');
  for(let i=0;i<6;i++) await page.keyboard.press('ArrowRight');
  await expect(slide).toHaveAttribute('data-slide-id','S46');
  await page.keyboard.press('ArrowLeft');
  await expect(slide).toHaveAttribute('data-slide-id','refs');
  await page.keyboard.press('o'); await page.locator('[data-target="S46"]').click();
  await expect(slide).toHaveAttribute('data-slide-id','S46');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('PageDown');
  await expect(slide).toHaveAttribute('data-slide-id','S46');
});

test('fullscreen can be entered and exited without losing the slide', async ({page}) => {
  await page.goto('/sitcon-dlm?start=1');
  const slide=page.locator('.page-incoming .dlm-slide');
  await expect(slide).toHaveAttribute('data-slide-id','S01');
  await page.keyboard.press('f');
  await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(true);
  await page.keyboard.press('f');
  await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(false);
  await expect(slide).toHaveAttribute('data-slide-id','S01');
});

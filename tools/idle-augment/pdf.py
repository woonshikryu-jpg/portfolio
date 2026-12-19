import os
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':900}, reduced_motion='reduce')
        pg = await ctx.new_page(); await pg.goto('file://' + os.path.abspath('out.html')); await pg.wait_for_timeout(1500)
        await pg.emulate_media(media='print')
        await pg.pdf(path='out.pdf', format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()
asyncio.run(main())

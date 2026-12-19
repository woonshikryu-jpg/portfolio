import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w,h,name in [(1440,900,'d'),(390,844,'m')]:
            pg = await b.new_page(viewport={'width':w,'height':h})
            await pg.goto('file:///home/claude/portfolio/tools/idle-augment/out.html')
            await pg.evaluate("localStorage.setItem('ia-card-v1',JSON.stringify({picks:[{gate:1,el:0},{gate:2,el:0},{gate:3,el:0},{gate:4,el:0}],skip:true}))")
            for hsh in sys.argv[1:]:
                await pg.goto('file:///home/claude/portfolio/tools/idle-augment/out.html#'+hsh); await pg.wait_for_timeout(500)
                el = await pg.query_selector('#'+hsh)
                await el.scroll_into_view_if_needed(); await pg.evaluate("window.scrollBy(0,-90)"); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'/tmp/{name}_{hsh}.png')
        await b.close()
asyncio.run(main())

import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1440,'height':900})
        u='file:///home/claude/build/out.html'
        await pg.goto(u); await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/r_home.png')
        await pg.evaluate("document.getElementById('route').scrollIntoView()"); await pg.wait_for_timeout(300); await pg.evaluate("scrollBy(0,-70)")
        await pg.screenshot(path='/tmp/r_route.png')
        for h in ['p1','result','proof','s3-5','s6-2']:
            await pg.goto(u+'#'+h); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'/tmp/r_{h}.png')
        await pg.goto(u+'#result'); await pg.wait_for_timeout(500); await pg.evaluate("scrollBy(0,800)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/r_result2.png')
        m=await b.new_page(viewport={'width':390,'height':844})
        await m.goto(u); await m.wait_for_timeout(500); await m.screenshot(path='/tmp/r_mhome.png')
        await m.goto(u+'#s3-5'); await m.wait_for_timeout(600); await m.screenshot(path='/tmp/r_m35.png')
        await b.close()
asyncio.run(m())

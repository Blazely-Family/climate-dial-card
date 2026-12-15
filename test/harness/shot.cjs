const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1100},deviceScaleFactor:2});
p.on('console',m=>{if(m.type()==='error')console.log('console:',m.text())});p.on('pageerror',e=>console.log('pageerror:',e.message));
await p.goto('http://localhost:8765/test/harness/page.html');await p.waitForTimeout(1500);await p.screenshot({path:process.argv[2],fullPage:true});await b.close();})();

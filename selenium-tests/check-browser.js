
const { Builder } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

async function testBrowser() {
    let driver;

    try {
        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(new chrome.Options())
            .build();

        console.log("Chrome opened successfully!");

        await driver.get("http://localhost:5173");

        await driver.sleep(2000);

        const title = await driver.getTitle();
        const url = await driver.getCurrentUrl();
        const body = await driver.findElement({ css: "body" }).getText();

        if (body.trim().length > 0) {
            console.log("PASS: Frontend page loaded successfully.");
        } else {
            console.log("FAIL: Frontend page is empty.");
        }

        console.log("Page title:", title);
        console.log("URL:", url);

        await driver.takeScreenshot().then(image => {
            require("fs").writeFileSync(
                "selenium-tests/homepage.png",
                image,
                "base64"
            );
        });

        console.log("Screenshot saved!");

    } catch (error) {
        console.log("TEST FAILED:", error.message);
    } finally {
        if (driver) {
            await driver.quit();
        }
    }
}

testBrowser();

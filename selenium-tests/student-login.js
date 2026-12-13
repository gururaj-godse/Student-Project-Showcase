
const { Builder, By, until } = require("selenium-webdriver");

async function testStudentLogin() {
    let driver;

    try {
        driver = await new Builder().forBrowser("chrome").build();

        await driver.get("http://localhost:5173");

        await driver.wait(until.elementLocated(By.css('input[type="email"]')), 10000);

        await driver.findElement(By.css('input[type="email"]'))
            .sendKeys("student2@test.com");

        await driver.findElement(By.css('input[type="password"]'))
            .sendKeys("student123");

        await driver.findElement(By.css('button[type="submit"]')).click();

        await driver.sleep(2000);

        const pageText = await driver.findElement(By.css("body")).getText();

        if (pageText.includes("Logout")) {
            console.log("PASS: Student login successful!");
        } else {
            console.log("CHECK: Login response needs verification.");
        }

        const screenshot = await driver.takeScreenshot();

        require("fs").writeFileSync(
            "selenium-tests/student-login.png",
            screenshot,
            "base64"
        );

    } catch (error) {
        console.log("FAIL:", error.message);
    } finally {
        if (driver) await driver.quit();
    }
}

testStudentLogin();

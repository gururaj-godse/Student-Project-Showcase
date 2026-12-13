
const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");

async function testProjectSubmission() {
    let driver;

    try {
        driver = await new Builder().forBrowser("chrome").build();
        await driver.get("http://localhost:5173");

        // STEP 1: Login
        await driver.wait(
            until.elementLocated(By.css('input[type="email"]')),
            10000
        );

        await driver.findElement(By.css('input[type="email"]'))
            .sendKeys("student2@test.com");

        await driver.findElement(By.css('input[type="password"]'))
            .sendKeys("student123");

        await driver.findElement(By.css('button[type="submit"]')).click();

        // STEP 2: Wait for project form
        await driver.wait(
            until.elementLocated(By.css('input[placeholder="Project Title"]')),
            10000
        );

        // STEP 3: Fill project details
        const projectTitle = "Selenium Test Project " + Date.now();

        const fields = [
            ['input[placeholder="Project Title"]', projectTitle],
            ['textarea[placeholder="Project Description"]',
                "This project is submitted automatically using Selenium WebDriver."],
            ['input[placeholder^="Technologies"]',
                "React, Node.js, MongoDB"],
            ['input[placeholder="GitHub Repository Link"]',
                "https://github.com/example/test-project"],
            ['input[placeholder="Live Demo Link"]',
                "https://example.com"]
        ];

        for (const [selector, value] of fields) {
            const field = await driver.findElement(By.css(selector));
            await field.clear();
            await field.sendKeys(value);
            console.log("Filled:", selector);
        }

        console.log("All five fields filled!");

        // STEP 4: Click Submit ONLY ONCE
        const submitButton = await driver.findElement(
            By.xpath("//button[normalize-space()='Submit Project']")
        );

        await submitButton.click();
        console.log("Submit button clicked!");
        await driver.sleep(2000);

const alerts = await driver.findElements(By.css(".error, .alert, [role='alert']"));

for (const alert of alerts) {
    if (await alert.isDisplayed()) {
        console.log("FORM ERROR:", await alert.getText());
    }
}

        // STEP 5: Wait for submission result
        await driver.sleep(5000);

        const body = await driver.findElement(By.css("body")).getText();

        console.log("\nPAGE CONTENT AFTER SUBMISSION:\n");
        console.log(body);

        if (
            body.includes("Project submitted successfully!") ||
            body.includes(projectTitle)
        ) {
            console.log("\nPASS: Project submission successful!");

            fs.writeFileSync(
                "selenium-tests/project-submission.png",
                await driver.takeScreenshot(),
                "base64"
            );

            console.log("Screenshot saved!");
        } else {
            throw new Error("Project submission could not be verified.");
        }

    } catch (error) {
        console.log("\nFAIL:", error.message);

        if (driver) {
            fs.writeFileSync(
                "selenium-tests/project-submission-failure.png",
                await driver.takeScreenshot(),
                "base64"
            );

            console.log("Failure screenshot saved.");
        }
    } finally {
        if (driver) await driver.quit();
    }
}

testProjectSubmission();

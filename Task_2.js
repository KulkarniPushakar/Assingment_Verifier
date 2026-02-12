
const { chromium } = require("playwright");
const readline = require("readline");

async function verifyTajMahalPage(url) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 10000
    });

    const result = await page.evaluate(() => {
      try {
        const titleEl = document.querySelector("h1#firstHeading");
        if (!titleEl) {
          return {
            success: false,
            reason: "Page title element not found",
            evidence: {
              selector: "h1#firstHeading"
            }
          };
        }

        const pageTitle = titleEl.textContent.trim();

        if (!pageTitle.toLowerCase().includes("taj mahal")) {
          return {
            success: false,
            reason: "Page title does not contain 'Taj Mahal'",
            evidence: {
              pageTitle
            }
          };
        }

        const locationRow = Array.from(
          document.querySelectorAll(".infobox tr")
        ).find(row =>
          row.textContent.toLowerCase().includes("location")
        );

        if (!locationRow) {
          return {
            success: false,
            reason: "Location field not found in infobox",
            evidence: {
              selector: ".infobox tr:contains('Location')"
            }
          };
        }

        const locationCell = locationRow.querySelector("td");
        const extractedLocation = locationCell
          ? locationCell.textContent.trim()
          : "";

        if (!extractedLocation.toLowerCase().includes("agra")) {
          return {
            success: false,
            reason: "Infobox location does not contain 'Agra'",
            evidence: {
              extractedLocation
            }
          };
        }

        return {
          success: true,
          reason:
            "Page title contains 'Taj Mahal' and infobox location contains 'Agra'",
          evidence: {
            pageTitle,
            extractedLocation,
            selectors: {
              title: "h1#firstHeading",
              location: ".infobox tr:contains('Location') td"
            }
          }
        };
      } catch (err) {
        return {
          success: false,
          reason: "Failed to parse HTML",
          evidence: { error: err.message }
        };
      }
    });

    await browser.close();
    return result;

  } catch (err) {
    await browser.close();

    if (err.message.toLowerCase().includes("timeout")) {
      return {
        success: false,
        reason: "Network timeout",
        evidence: { error: err.message }
      };
    }

    return {
      success: false,
      reason: "Failed to load page",
      evidence: { error: err.message }
    };
  }
}


const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Enter Wikipedia URL: ", async (url) => {
  const result = await verifyTajMahalPage(url);
  console.log("\nResult:");
  console.log(result);
  rl.close();
});

module.exports = { verifyTajMahalPage };
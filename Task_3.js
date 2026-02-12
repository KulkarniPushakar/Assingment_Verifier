// verifiers/snapshotVerifier.js

const fs = require("fs");
const cheerio = require("cheerio");
const readline = require("readline");

/**
 * Verify listing details from static HTML snapshot
 * @param {string} htmlString
 * @returns {{success: boolean, reason: string, evidence: object}}
 */
function verifyFromHtml(htmlString) {
  try {
    const $ = cheerio.load(htmlString);

    // ---- Extract values from DOM ----
    const price = Number($("[data-price]").attr("data-price"));
    const city = $("[data-city]").attr("data-city");
    const bedrooms = Number($("[data-bedrooms]").attr("data-bedrooms"));

    // ---- Hardcoded Task-3 Constraints ----
    const constraints = {
      maxPrice: 3000,
      city: "Pune",
      bedrooms: 2
    };

    const violations = [];

    if (isNaN(price)) {
      violations.push("price_missing");
    } else if (price > constraints.maxPrice) {
      violations.push("price");
    }

    if (!city) {
      violations.push("city_missing");
    } else if (city.toLowerCase() !== constraints.city.toLowerCase()) {
      violations.push("city");
    }

    if (isNaN(bedrooms)) {
      violations.push("bedrooms_missing");
    } else if (bedrooms !== constraints.bedrooms) {
      violations.push("bedrooms");
    }

    // ---- FAIL ----
    if (violations.length > 0) {
      return {
        success: false,
        reason: `Constraint violations: ${violations.join(", ")}`,
        evidence: {
          extracted: { price, city, bedrooms },
          expected: constraints,
          violations
        }
      };
    }

    // ---- PASS ----
    return {
      success: true,
      reason: `All constraints satisfied: price ${price} ≤ ${constraints.maxPrice}, city '${city}', bedrooms ${bedrooms}`,
      evidence: {
        price,
        city,
        bedrooms,
        selectors: {
          price: "[data-price]",
          city: "[data-city]",
          bedrooms: "[data-bedrooms]"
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
}

/* ---------------- CLI ENTRY ---------------- */

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Enter snapshot file path: ", (filePath) => {
  try {
    // Clean pasted Windows paths with quotes
    const cleanedPath = filePath.trim().replace(/^["']|["']$/g, "");

    const html = fs.readFileSync(cleanedPath, "utf8");
    const result = verifyFromHtml(html);

    console.log("\nResult:");
    console.log(JSON.stringify(result, null, 2));

  } catch (err) {
    console.log(JSON.stringify({
      success: false,
      reason: "Failed to read snapshot file",
      evidence: { error: err.message }
    }, null, 2));
  }

  rl.close();
  process.exit(0);
});

module.exports = { verifyFromHtml };
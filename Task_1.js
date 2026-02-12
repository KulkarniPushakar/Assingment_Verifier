

const readline = require("readline");

function verifyGithubIssueSearch(urlString) {
  try {
    const url = new URL(urlString);

    
    const rawQuery = url.searchParams.get("q") || "";
    const decodedQuery = decodeURIComponent(rawQuery).toLowerCase();

    const tokens = decodedQuery.split(/\s+/);

    const requiredTokens = [
      "repo:microsoft/playwright",
      "is:issue",
      "is:open",
      "label:bug"
    ];

    const missingTokens = requiredTokens.filter(
      token => !tokens.includes(token)
    );

    const typeParam = url.searchParams.get("type");

    if (missingTokens.length > 0 || typeParam !== "issues") {
      return {
        success: false,
        reason: "Required constraints missing",
        evidence: {
          tokensFound: tokens,
          missingTokens,
          type: typeParam
        }
      };
    }

    return {
      success: true,
      reason:
        "URL contains repo:microsoft/playwright, is:issue, is:open, label:bug, type=issues",
      evidence: {
        repo: "microsoft/playwright",
        type: typeParam,
        tokensFound: requiredTokens
      }
    };
  } catch (err) {
    return {
      success: false,
      reason: "Invalid URL",
      evidence: { error: err.message }
    };
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Enter GitHub search URL: ", (inputUrl) => {
  const result = verifyGithubIssueSearch(inputUrl);
  console.log("\nResult:");
  console.log(result);
  rl.close();
});

module.exports = { verifyGithubIssueSearch };
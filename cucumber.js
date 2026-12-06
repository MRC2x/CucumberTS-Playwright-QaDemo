// Cucumber.js configuration. Runtime parameters come from environment variables (see README)
const parallel = Number(process.env.PARALLEL ?? 1);
const retry = Number(process.env.RETRY ?? 0);

module.exports = {
    default: {
        require: ["src/hooks/**/*.ts", "src/test/steps/**/*.ts"],
        requireModule: ["ts-node/register"],
        // excluded scenarios, combined (AND) with any --tags passed on the command line
        tags: "not @Ignore and not @wip and not @knownbug",
        format: [
            "progress-bar",
            "summary",
            "html:test-results/cucumber-report.html",
            "json:test-results/cucumber-report.json",
            // the reporter's own output goes to a dummy file, results are written to resultsDir
            "allure-cucumberjs/reporter:test-results/allure-reporter.txt",
        ],
        formatOptions: {
            snippetInterface: "async-await",
            // allure-cucumberjs options
            resultsDir: "test-results/allure-results",
            links: {
                // @tmsLink=CART-1 -> TMS link "CART-1"
                tms: { pattern: [/^@tmsLink=.+/], urlTemplate: "%s", nameTemplate: "%s" },
            },
        },
        parallel,
        retry,
    },
};

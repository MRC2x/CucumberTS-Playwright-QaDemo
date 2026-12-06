# CucumberTS-Playwright-QaDemo

BDD UI test automation examples for [qademo.com](https://qademo.com), built with Cucumber.js, Playwright and TypeScript.
Scenarios run in parallel, failures can be retried, and results go to an Allure report with screenshots, videos and Playwright traces. Can be executed on GitHub Actions.
A TypeScript port of [CucumberJVM-Playwright-QaDemo](../CucumberJVM-Playwright-QaDemo): same scenarios, different language binding.

## Stack

| Area           | Tool                                                       | Version |
|----------------|------------------------------------------------------------|---------|
| Language       | TypeScript (run via ts-node)                               | 5.9     |
| Runtime        | Node.js                                                    | 22.17+  |
| Browser driver | [Playwright](https://playwright.dev/)                      | 1.62.0  |
| BDD            | [Cucumber.js](https://github.com/cucumber/cucumber-js)     | 13.x    |
| Reporting      | [Allure 3](https://allurereport.org/) + `allure-cucumberjs` | 3.x     |
| CI             | GitHub Actions + GitHub Pages (report hosting)             |         |

## Project structure

```
src
├── hooks/
│   ├── hooks.ts        # browser per worker, context per scenario, failure attachments
│   └── world.ts        # per-scenario state (page, context, selected products, page objects)
├── infra/
│   ├── config.ts       # runtime parameters (env vars), credentials and timeouts
│   ├── auth.ts         # API sign-in
│   ├── browser.ts      # browser launch
│   ├── expect.ts       # Playwright expect with the project's default timeout
│   └── logger.ts       # winston logger
├── pages/
│   ├── components/     # reusable UI components (navigation bar, product card), cart sync helper
│   └── *.ts            # page objects (Home, Catalog, Product, Cart)
└── test/
    ├── features/       # .feature files
    └── steps/          # step definitions
```

Design notes:
- **One browser per worker, one context per scenario.** Each worker process launches its own `Browser`; every scenario gets a fresh `BrowserContext`, so scenarios are isolated and can run in parallel.
- **Per-scenario state lives in the Cucumber World** (`CustomWorld`), the counterpart of `TestContext` + PicoContainer DI in the JVM project. Step definitions use `function` (not arrow functions) to get `this: CustomWorld`.
- **Assertions** are Playwright's web-first `expect` with a custom message: `expect(locator, "message").toHaveText(...)`.
- **API sign-in.** "Signed-in user" steps log in through `/api/auth/login` and seed the session into the context, skipping the login UI.
- **Cart changes wait for the server.** The cart is stored server-side and the UI updates optimistically, so clicks that add or remove items wait for the `/api/cart/items` response before the next step runs.

## Running locally

```bash
npm install
npx playwright install chromium   # or: npm run install-browsers

npm test                                   # all scenarios
npm test -- --tags @CART-1                 # by tag expression
BROWSER=firefox HEADLESS=true npm test     # with parameters
PARALLEL=4 RETRY=2 VIDEO=true npm test
LOGIN=<user> PASSWORD=<password> npm test  # signed-in scenarios need credentials
npm run typecheck
```

The feature folder is passed by the `test` script, not by `cucumber.js`, so a path given by the IDE replaces it instead of being merged with it. Running `npx cucumber-js` directly needs the path: `npx cucumber-js src/test/features`.

Requires Node.js 22.17+ (or 24+). On older 22.x versions Cucumber's use of `fs.glob` prints an `ExperimentalWarning`.

## Parameters

Passed as environment variables.

| Variable    | Default              | Description                                                  |
|-------------|----------------------|--------------------------------------------------------------|
| `BROWSER`   | `chromium`           | `chromium` (alias `chrome`), `firefox`, `webkit`             |
| `HEADLESS`  | `false`              | Run the browser without UI                                   |
| `BASE_URL`  | `https://qademo.com` | Application URL, relative paths in steps resolve against it  |
| `PARALLEL`  | `1`                  | Number of parallel workers                                   |
| `RETRY`     | `0`                  | How many times to retry a failed scenario                    |
| `VIDEO`     | `false`              | Record video; kept and attached only for failed scenarios    |
| `TRACE`     | `true`               | Record a Playwright trace; kept and attached only on failure |
| `LOG_LEVEL` | `info`               | winston log level                                            |
| `LOGIN`     | —                    | Test user login, required for signed-in scenarios            |
| `PASSWORD`  | —                    | Test user password, required for signed-in scenarios         |

`LOGIN` and `PASSWORD` are only read by signed-in scenarios; those fail fast with a clear message if they are missing.

Scenarios tagged `@Ignore`, `@wip` or `@knownbug` are always excluded.

## Running on CI

Tests run on GitHub Actions via the manually triggered [**Web tests - Manual Execution**](https://github.com/MRC2x/CucumberTS-Playwright-QaDemo/actions/workflows/manual-run.yml) workflow:
**Actions → Web tests - Manual Execution → Run workflow**.

| Input       | Default    | Description                                                          |
|-------------|------------|----------------------------------------------------------------------|
| `BROWSER`   | `chromium` | `chromium`, `firefox` or `webkit`                                    |
| `TEST_TAG`  | _(empty)_  | Cucumber tag expression, e.g. `@CART-1` or `@Checkout`; empty = all  |
| `PARALLEL`  | `true`     | Parallel execution                                                   |
| `THREADS`   | `2`        | Number of parallel workers (1–4), parallel execution only            |

The workflow:
1. Runs the tests headless inside the `mcr.microsoft.com/playwright` container.
2. Uploads the raw Allure results as a build artifact (kept for 3 days).
3. Generates the Allure report and publishes it to GitHub Pages, one folder per run.
4. Posts a results summary table and the report link to the run summary.

Failed scenarios don't fail the workflow (the test step has `continue-on-error`): check the results summary or the Allure report.
The workflow fails only when the run produced no results at all, i.e. the test run itself is broken.

Required repository secrets:

| Secret               | Description         |
|----------------------|---------------------|
| `TEST_USER_LOGIN`    | Test user login     |
| `TEST_USER_PASSWORD` | Test user password  |

They are passed to the tests as `LOGIN` / `PASSWORD` and are used by signed-in scenarios only.

GitHub Pages must be enabled for the `gh-pages` branch (**Settings → Pages → Deploy from a branch**); the branch is created by the first run.

> When bumping `@playwright/test` in `package.json`, update the container image tag in the workflow to match. When bumping the `allure` devDependency, update the version in the "Generate Allure report" step.

## Test report

Written to `test-results/`:
- `allure-results/` — raw Allure results, cleared before every `npm test`
- `cucumber-report.html` / `cucumber-report.json`
- `traces/` — open with `npx playwright show-trace <file>` or at https://trace.playwright.dev
- `logs/run.log`

For failed scenarios the reports contain a screenshot of every open page, a Playwright trace (viewable right in the Allure 3 report) and a video, when run with `VIDEO=true`. Retried scenarios are grouped together with their previous attempts.

**Locally**, generate and open the Allure report:

```bash
npm run report        # test-results/allure-results -> test-results/allure-report
npm run report:open
```

**On CI**, every run is published to GitHub Pages (with some delay):

```
https://mrc2x.github.io/CucumberTS-Playwright-QaDemo/<run_number>/
```

The direct link appears in the workflow run summary.

import { QUERY_KEYS } from "../src/constants/params";
import { generateLicenseClueNavigationUrl } from "../src/utils/navigatorQueries";

describe("license clue navigation", () => {
  it("round-trips expressions and paths containing URL delimiters", () => {
    const expression = "MIT OR Apache-2.0";
    const path = "src/a&b+#%.c";
    const url = new URL(generateLicenseClueNavigationUrl(expression, path, 3), "https://example.org");
    expect(url.searchParams.get(QUERY_KEYS.LICENSE_CLUE_EXPRESSION)).toBe(expression);
    expect(url.searchParams.get(QUERY_KEYS.LICENSE_CLUE_FILE_PATH)).toBe(path);
    expect(url.searchParams.get(QUERY_KEYS.LICENSE_CLUE_FILE_CLUE_IDX)).toBe("3");
  });
});

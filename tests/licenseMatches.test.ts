import { readFileSync } from "fs";
import path from "path";
import { WorkbenchDB } from "../src/services/workbenchDB";
import { Resource, RawTopLevelData } from "../src/services/importedJsonTypes";

jest.mock("../src/utils/ensureRendererDeps", () => ({}));

describe("License match imports", () => {
  it.each([
    { source: "file", fields: { license_expression_spdx: "LicenseRef-custom" }, expected: "LicenseRef-custom" },
    { source: "package", fields: { license_expression_spdx: "LicenseRef-pkg" }, expected: "LicenseRef-pkg" },
    { source: "file", fields: { spdx_license_expression: "LicenseRef-old" }, expected: "LicenseRef-old" },
    { source: "file", fields: {}, expected: "Apache-2.0" },
  ])("imports $expected from a $source match without reference matches", ({
    source, fields, expected,
  }) => {
    const fixture = path.join(
      __dirname, "test-scans/licenses/withLicenses_legacy.json"
    );
    const scan: RawTopLevelData & { files: Resource[] } = JSON.parse(
      readFileSync(fixture, "utf8")
    );
    const file = scan.files.find((resource) => resource.license_detections?.length);
    const detection = file.license_detections[0];
    Object.assign(detection.matches[0], fields);
    if (source === "package") {
      file.package_data = [{
        purl: "pkg:npm/example",
        license_detections: [detection],
      }] as Resource["package_data"];
      file.license_detections = [];
    }

    const parser = WorkbenchDB.prototype;
    const data = parser._parseTopLevelFields(fixture, scan);
    parser._parseLicenseDetections(file, data);

    const match = data.license_detections_map.get(detection.identifier).matches[0];
    expect(match.spdx_license_expression).toBe(expected);
    expect(match).not.toHaveProperty("license_expression_spdx");
    expect(match.license_expression_spdx_keys.map(({ key }) => key)).toEqual([expected]);
  });
});

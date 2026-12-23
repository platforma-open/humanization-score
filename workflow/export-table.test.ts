import { ML, awaitStableState, tplTest } from "@platforma-sdk/test";
import { deepStrictEqual } from "node:assert";

// From the repository root after building the workflow, with a running backend:
// pnpm --dir model exec vitest run --root ../workflow export-table.test.ts
tplTest.skipIf(!process.env.PL_ADDRESS)(
  "sparse Parquet exports preserve the plain and filtered builders' distinct missing values",
  { timeout: 360000 },
  async ({ helper, driverKit }) => {
    const result = await helper.renderTemplate(
      false,
      { type: "from-file", path: "../workflow/dist/tengo/tpl/test.export-table.test.plj.gz" },
      ["plain", "filtered", "oldPlain", "oldFiltered"],
      (tx) => {
        const column = (data: Record<string, string>) => {
          const ref = tx.createStruct(
            { name: "PColumnData/Json", version: "1" },
            JSON.stringify({ keyLength: 1, data }),
          );
          tx.lockInputs(ref);
          return ref;
        };
        const spec = (name: string) => ({
          kind: "PColumn",
          name,
          valueType: "String",
          axesSpec: [{ name: "test/key", type: "String" }],
        });
        const specs = { a: spec("test/a"), b: spec("test/b"), subset: spec("test/subset") };
        return {
          specs: tx.createValue(ML.Pl.JsonObject, JSON.stringify(specs)),
          a: column({ '["01"]': "a1", '["02"]': "a2" }),
          b: column({ '["02"]': "b2", '["03"]': "b3" }),
          subset: column({ '["01"]': "yes", '["03"]': "yes" }),
        };
      },
    );
    const content = async (output: "plain" | "filtered" | "oldPlain" | "oldFiltered") => {
      const handle = await awaitStableState(
        result.computeOutput(output, (acc, ctx) =>
          acc ? driverKit.blobDriver.getOnDemandBlob(acc.persist(), ctx).handle : undefined,
        ),
        300000,
      );
      return driverKit.blobDriver.getContent(handle!);
    };
    deepStrictEqual(await content("plain"), await content("oldPlain"));
    deepStrictEqual(await content("filtered"), await content("oldFiltered"));
  },
);

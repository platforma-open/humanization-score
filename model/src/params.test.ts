import type { BlockParams } from "@platforma-open/milaboratories.humanness-score.kind";
import type { ColumnUniversalId, PlDataTableStateV2 } from "@platforma-sdk/model";
import { createPlDataTableStateV2, createPlRef } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import type { BlockData } from "./index";
import { dataModel, defaultGraphStateHistogram } from "./index";
import { applyParams, templateParams } from "./params";

const defaults = (): BlockData => dataModel.getDefaultData().data;

/** Params and data as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const dataset = createPlRef("block-clonotyping-1", "clonotypes.anchor");
const otherDataset = createPlRef("block-clonotyping-2", "clonotypes.anchor");
const subset = createPlRef("block-labeling-1", "labels.subset");

/** View state the user built up in the table and histogram: params never describe it. */
function viewedTable(): PlDataTableStateV2 {
  return {
    ...createPlDataTableStateV2(),
    pTableParams: {
      sourceId: "source-1",
      hiddenColIds: [{ type: "column", id: "column-1" as ColumnUniversalId }],
      sorting: null,
      filters: null,
      defaultFilters: null,
    },
  };
}

function viewedHistogram(): BlockData["graphStateHistogram"] {
  return {
    ...defaultGraphStateHistogram(),
    title: "Scores of the subset",
    axesSettings: { other: { binsCount: 50 } },
  };
}

/** Every field set, plus view state. */
function filled(): BlockData {
  return {
    customBlockLabel: "Lead candidates",
    inputAnchor: dataset,
    filterRef: subset,
    mem: 32,
    tableState: viewedTable(),
    graphStateHistogram: viewedHistogram(),
  };
}

const fullParams: BlockParams = {
  inputAnchor: otherDataset,
  filterRef: subset,
  customBlockLabel: "Second run",
  mem: 64,
};

const paramCases: [string, BlockParams][] = [
  ["empty", {}],
  ["dataset only", { inputAnchor: dataset }],
  ["every field", fullParams],
];

const dataCases: [string, () => BlockData][] = [
  ["defaults", defaults],
  ["filled", filled],
  ["filled, no subset or memory", () => ({ ...filled(), filterRef: undefined, mem: undefined })],
];

describe("templateParams(applyParams(d, p)) does not depend on d", () => {
  for (const [paramsName, params] of paramCases) {
    for (const [dataName, data] of dataCases) {
      test(`${paramsName} params onto ${dataName} data`, () => {
        const p = viaJson(params);
        expect(viaJson(templateParams(applyParams(data(), p)))).toEqual(
          viaJson(templateParams(applyParams(defaults(), p))),
        );
      });
    }
  }
});

describe("applyParams(d, templateParams(d)) is d", () => {
  for (const [dataName, data] of dataCases) {
    test(`${dataName} data`, () => {
      const d = viaJson(data());
      expect(viaJson(applyParams(d, viaJson(templateParams(d))))).toEqual(d);
    });
  }
});

describe("applyParams", () => {
  test("on defaults gives what init(params) used to", () => {
    expect(viaJson(applyParams(defaults(), viaJson(fullParams)))).toEqual(
      viaJson({
        customBlockLabel: "Second run",
        inputAnchor: otherDataset,
        filterRef: subset,
        mem: 64,
        tableState: createPlDataTableStateV2(),
        graphStateHistogram: defaultGraphStateHistogram(),
      }),
    );
    expect(viaJson(applyParams(defaults(), {}))).toEqual(viaJson(defaults()));
  });

  test("keeps the table and histogram state", () => {
    const result = applyParams(filled(), viaJson(fullParams));
    expect(result.tableState).toEqual(viewedTable());
    expect(result.graphStateHistogram).toEqual(viewedHistogram());
  });

  test("unsets the fields absent from params", () => {
    const result = applyParams(filled(), viaJson({ inputAnchor: otherDataset }));
    expect(result.inputAnchor).toEqual(otherDataset);
    expect(result.filterRef).toBeUndefined();
    expect(result.mem).toBeUndefined();
    expect(result.customBlockLabel).toBe("");
  });
});

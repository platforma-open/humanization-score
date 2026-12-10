import type { BlockParams } from "@platforma-open/milaboratories.humanness-score.kind";
import type { BlockData } from "./index";

/**
 * Inverse of the kind's init-params contract: the four fields a user sets by hand.
 * The table / histogram state is view state, not configuration a template carries.
 */
export function templateParams(data: BlockData): BlockParams {
  return {
    inputAnchor: data.inputAnchor,
    filterRef: data.filterRef,
    customBlockLabel: data.customBlockLabel,
    mem: data.mem,
  };
}

/**
 * Puts the params onto block data. Every params field is a whole value with nothing inside it to
 * keep, so it is written as the params have it, and an absent field unsets it (the label falls back
 * to empty). The table and histogram state are kept.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    inputAnchor: params.inputAnchor,
    filterRef: params.filterRef,
    customBlockLabel: params.customBlockLabel ?? "",
    mem: params.mem,
  };
}

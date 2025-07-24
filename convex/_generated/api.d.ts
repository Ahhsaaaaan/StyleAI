/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as agents_helpers from "../agents/helpers.js";
import type * as celebrityMatcher from "../celebrityMatcher.js";
import type * as http from "../http.js";
import type * as services_celebrityParser from "../services/celebrityParser.js";
import type * as services_matchScorer from "../services/matchScorer.js";
import type * as services_tavilyService from "../services/tavilyService.js";
import type * as services_traitExtractor from "../services/traitExtractor.js";
import type * as storage from "../storage.js";
import type * as types_matching from "../types/matching.js";
import type * as users from "../users.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  "agents/helpers": typeof agents_helpers;
  celebrityMatcher: typeof celebrityMatcher;
  http: typeof http;
  "services/celebrityParser": typeof services_celebrityParser;
  "services/matchScorer": typeof services_matchScorer;
  "services/tavilyService": typeof services_tavilyService;
  "services/traitExtractor": typeof services_traitExtractor;
  storage: typeof storage;
  "types/matching": typeof types_matching;
  users: typeof users;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

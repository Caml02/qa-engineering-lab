import { caseStudy } from "./case-study";
import { localeBlockContent, localeString, localeText } from "./locale";
import { post } from "./post";
import { profile } from "./profile";

export const schemaTypes = [localeString, localeText, localeBlockContent, profile, caseStudy, post];

/** Document types that exist once, with their type name as the document ID. */
export const singletonTypes = new Set(["profile"]);

import { readFileSync, writeFileSync } from "node:fs";

const json = JSON.parse(readFileSync("./src/i18n/dictionaries/en.json", "utf8"));

function generateType(obj, indent = "  ", optionalKeys = null) {
  if (typeof obj === "string") return "string";
  if (typeof obj === "number") return "number";
  if (typeof obj === "boolean") return "boolean";
  if (Array.isArray(obj)) {
    if (obj.length > 0) {
      const first = obj[0];
      // A key present in the first array item but missing from any other item
      // is optional — emit `key?:` so the type matches all items (e.g.
      // cookies.sections[].bullets).
      let itemOptional = null;
      if (typeof first === "object" && first !== null && !Array.isArray(first)) {
        itemOptional = new Set();
        for (const item of obj.slice(1)) {
          if (typeof item === "object" && item !== null && !Array.isArray(item)) {
            for (const key of Object.keys(first)) {
              if (!(key in item)) itemOptional.add(key);
            }
          }
        }
        if (itemOptional.size === 0) itemOptional = null;
      }
      return `Array<${generateType(first, indent, itemOptional)}>`;
    }
    return "any[]";
  }
  if (typeof obj === "object" && obj !== null) {
    let result = "{\n";
    for (const [key, value] of Object.entries(obj)) {
      const optional = optionalKeys && optionalKeys.has(key) ? "?" : "";
      // Keys with hyphens/other non-identifier characters (e.g. SectionType
      // values like `e-service-grid`) must be quoted to stay valid TS.
      const keyStr = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)
        ? key
        : JSON.stringify(key);
      result += `${indent}${keyStr}${optional}: ${generateType(value, indent + "  ")};\n`;
    }
    result += `${indent.substring(0, indent.length - 2)}}`;
    return result;
  }
  return "any";
}

const typeStr = `export interface Dictionary ${generateType(json)}\n`;

writeFileSync("./src/i18n/dictionaries/index.ts", typeStr);
console.log("Done generating types");

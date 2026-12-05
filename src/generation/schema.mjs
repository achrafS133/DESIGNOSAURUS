import Ajv from "ajv";
import schema from "../../schemas/ui-document.schema.json" with { type: "json" };

const ajv = new Ajv({ allErrors: true, strict: true });
const validate = ajv.compile(schema);

function formatError(error) {
  const where = error.instancePath || "/";
  return `${where} ${error.message}`;
}

export function validateDocument(document) {
  if (validate(document)) return document;
  const detail = (validate.errors ?? []).map(formatError).join("; ");
  throw new Error(`Invalid UI document: ${detail}`);
}

export { schema };

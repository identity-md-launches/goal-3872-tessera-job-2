import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
for (const version of ["r4","r5"]) {
  const dir = fileURLToPath(new URL("../../test/scratch/"+version+"/",import.meta.url));
  const ts = require(dir+"node_modules/typescript");
  const name = dir+"caller.mts";
  const source = `import { parseRecordSet,validateRecordSet, type RecordSetOptions } from "./dist/contracts/canonical/index.js";
const options: RecordSetOptions = { workLimit: undefined };
validateRecordSet([],options);
parseRecordSet([],options);`;
  for (const exactOptionalPropertyTypes of [false,true]) {
    const options = { strict:true,exactOptionalPropertyTypes,noEmit:true,skipLibCheck:true,
      target:ts.ScriptTarget.ES2024,module:ts.ModuleKind.NodeNext,types:[] };
    const host=ts.createCompilerHost(options);
    const read=host.readFile;
    host.readFile=f=>f===name ? source : read(f);
    const program=ts.createProgram([name],options,host);
    const diagnostics=ts.getPreEmitDiagnostics(program);
    console.log(version,ts.version,exactOptionalPropertyTypes,diagnostics.map(d=>[d.code,d.file?.getLineAndCharacterOfPosition(d.start).line+1,ts.flattenDiagnosticMessageText(d.messageText," ")]));
    assert.deepEqual(diagnostics.map(d=>d.code), exactOptionalPropertyTypes ? [2375] : []);
  }
}

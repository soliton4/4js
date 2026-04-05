const fs = require("fs/promises");
const JSON5 = require("json5");

async function readJsonFile(filename) {
  const content = await fs.readFile(filename, "utf8");
  //const json = JSON.parse(content);
  const json = JSON5.parse(content);

  if (Array.isArray(json)) {
    return json.map(parse).join("\n");
  }

  if (json !== null && typeof json === "object") {
    return parse(json);
  }

  throw new Error("JSON root must be an object or an array of objects");
}

function generateFunctions(obj) {
  let res = "function()";
  
  if (obj.instructions && Array.isArray(obj.instructions)){
    res += obj.instructions.map(generateInstructions).join("\n");
  }else{
    res += "{};\n";
  }
  return res;
}


function generateInstructions(obj) {
  let res = "";
  if (obj.type == "block"){
    res += generateBlock(obj);
  }else{
    res += "/* unknown " + obj.type + " */\n"
  }
  return res;
}

function generateBlock(obj){
  let res = "{\n";
  if (obj.variables && Array.isArray(obj.variables)){
    res += obj.variables.map(declareVariable).join("\n");
  }
  
  if (obj.instructions && Array.isArray(obj.instructions)){
    res += obj.instructions.map(generateInstructions).join("\n");
  }
  
  res += "}\n";
  return res;
  
}

function declareVariable(obj){
  let res = "let ";
  res += obj.name;
  if ("init" in obj){
    res += " = ";
    res += obj.init;
  }
  
  res += ";\n";
  return res;
  
}


function parse(obj) {
  console.log("type: " + obj.type);

  let res = "";

  if (obj.type === "module"){
      if (Array.isArray(obj.functions)) {
        res += obj.functions.map(generateFunctions).join("\n");
      }
  }
  
  return "//output \n" + res;
}

// example usage
async function main() {
  const filename = process.argv[2];

  if (!filename) {
    console.error("Usage: node script.js <file.json>");
    process.exit(1);
  }

  try {
    const result = await readJsonFile(filename);
    console.log(result);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

main();
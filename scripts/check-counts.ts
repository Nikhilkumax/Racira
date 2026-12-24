import { calculatorRegistry } from "../src/domains/calculator/registry";

const liveByStatus = calculatorRegistry.filter(c => c.status === "live");
const liveByBuilt = calculatorRegistry.filter(c => c.status === "live" && c.isBuilt);

console.log("Total:", calculatorRegistry.length);
console.log("Status=live:", liveByStatus.length);
console.log("Status=live + isBuilt=true:", liveByBuilt.length);
console.log("Status=soon:", calculatorRegistry.filter(c => c.status === "soon").length);
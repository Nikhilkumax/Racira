import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";
import { reverseLinearGradient } from "./gradient";
import { toHex, toRgb255 } from "./color";

function find(root: ts.Node, predicate: (n: ts.Node) => boolean): ts.Node {
  if (predicate(root)) return root;
  const found = ts.forEachChild(root, n => { try { return find(n, predicate); } catch { return undefined; } });
  if (!found) throw Error("Missing source node");
  return found;
}
function component(file: string, name: string) {
  const tree = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return find(tree, n => ts.isFunctionDeclaration(n) && n.name?.text === name);
}
function fn(root: ts.Node, name: string) { return find(root, n => ts.isFunctionDeclaration(n) && n.name?.text === name).getText(); }
function run(expression: string, deps: Record<string, unknown>) {
  const js = ts.transpileModule(`const result = (${expression});`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
  return new Function(...Object.keys(deps), `${js};return result;`)(...Object.values(deps));
}

test("replacement includes exact matches and tolerance boundaries at 0, 40 and 200, preserving alpha", async () => {
  const root = component("src/domains/colors/registry/impl/index.tsx", "ColorReplacer");
  const effect = find(root, n => ts.isCallExpression(n) && n.expression.getText() === "useEffect") as ts.CallExpression;
  for (const tol of [0, 40, 200]) {
    const pixels = new Uint8ClampedArray([0,0,0,128, tol,tol,tol,255, tol+1,0,0,255]);
    const data = { data: pixels };
    const canvas = { width: 3, height: 1, getContext: () => ({ drawImage() {}, getImageData: () => data, putImageData() {} }) };
    run(effect.arguments[0].getText(), { file: {}, target: "#000000", replace: "#00FF00", tol, toRgb255, canvasRef: { current: canvas }, fileToImage: () => Promise.resolve({ width: 3, height: 1 }) })();
    await Promise.resolve();
    assert.deepEqual([...pixels], [0,255,0,128, 0,255,0,255, tol+1,0,0,255]);
  }
});

test("match and mismatch timeouts are canceled by reshuffle and unmount cleanup", () => {
  const root = component("src/domains/colors/registry/impl/extra2.tsx", "ColorMatchingGame");
  for (const match of [true, false]) {
    for (const action of ["reshuffle", "unmount"]) {
      let open = [0], matched: number[] = [], moves = 0, nextId = 0;
      const timers = new Map<number, () => void>();
      const pending = { current: null as number | null };
      const cancelPending = run(fn(root, "cancelPending"), { pending, clearTimeout: (id: number) => timers.delete(id) });
      const deps = { pending, cancelPending, toHex, cards: [{color:"#FF0000"},{color:match?"#FF0000":"#0000FF"}],
        setTimeout: (f:()=>void) => { timers.set(++nextId,f);return nextId; },
        setOpen: (v:number[]) => open=v, setMatched:(v:number[]|((n:number[])=>number[]))=>matched=typeof v==="function"?v(matched):v,
        setMoves:(v:number|((n:number)=>number))=>moves=typeof v==="function"?v(moves):v, setCards:()=>{} };
      run(fn(root,"flip"),{...deps,open,matched})(1);
      assert.equal(timers.size,1);
      assert.equal(moves,1);
      if(action==="reshuffle") { run(fn(root,"deal"),deps)(); assert.equal(moves,0);assert.deepEqual(open,[]); }
      else {
        const effect=find(root,n=>ts.isCallExpression(n)&&n.expression.getText()==="useEffect") as ts.CallExpression;
        const cleanup=run(effect.arguments[0].getText(),{deal:()=>{},cancelPending})();
        cleanup();
      }
      assert.equal(timers.size,0);assert.equal(pending.current,null);
      for(const callback of timers.values())callback();
      assert.deepEqual(matched,[]);
    }
  }
});

test("reversal retains functional colors, direction, explicit and implicit percentage positions", () => {
  for(const [colorA,colorB] of [["#F00","#00F"],["rgb(255, 0, 0)","rgb(0, 0, 255)"],["rgba(255, 0, 0, 0.5)","rgba(0, 0, 255, 1)"],["hsl(0, 100%, 50%)","hsl(240, 100%, 50%)"]]) {
    assert.equal(reverseLinearGradient(`linear-gradient(90deg, ${colorA} 20%, ${colorB} 80%)`),`linear-gradient(90deg, ${colorB} 20%, ${colorA} 80%)`);
  }
  assert.equal(reverseLinearGradient("linear-gradient(to right, red, green, blue)"),"linear-gradient(to right, blue 0%, green 50%, red 100%)");
  assert.equal(reverseLinearGradient("linear-gradient(red 10% 30%, blue 70%)"),"linear-gradient(blue 30%, red 70%, red 90%)");
  assert.equal(reverseLinearGradient("linear-gradient(red 60%, green, blue 20%)"),"linear-gradient(blue 40%, green 40%, red 40%)");
  assert.equal(reverseLinearGradient("linear-gradient(red -10%, blue 120%)"),"linear-gradient(blue -20%, red 110%)");
  for(const bad of ["", "red", "linear-gradient(red)", "linear-gradient(red,,blue)", "linear-gradient(rgb(1,2,3), blue", "linear-gradient(nonsense,blue)", "linear-gradient(FF0000,blue)", "linear-gradient(red 10px,blue)", "linear-gradient(var(--x),blue)", "linear-gradient(45deg, red, blue) trailing"])assert.equal(reverseLinearGradient(bad),null,bad);
});

test("normal game resolution records one matching pair or closes a mismatch", () => {
  const root=component("src/domains/colors/registry/impl/extra2.tsx","ColorMatchingGame");
  for(const match of [true,false]){
    let open=[0],matched:number[]=[],moves=0;
    const pending={current:null as number|null};
    const timers:Array<()=>void>=[];
    run(fn(root,"flip"),{open,matched,pending,cards:[{color:"#FF0000"},{color:match?"#FF0000":"#0000FF"}],
      setOpen:(v:number[])=>open=v,setMatched:(f:(m:number[])=>number[])=>matched=f(matched),
      setMoves:(f:(m:number)=>number)=>moves=f(moves),setTimeout:(f:()=>void)=>{timers.push(f);return 1;}})(1);
    assert.equal(moves,1);assert.deepEqual(open,[0,1]);timers[0]();
    assert.deepEqual(open,[]);assert.equal(matched.length/2,match?1:0);assert.equal(pending.current,null);
  }
});

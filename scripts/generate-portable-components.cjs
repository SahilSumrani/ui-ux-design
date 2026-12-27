const fs=require("node:fs"),path=require("node:path");
const parser=require("@babel/parser"),traverse=require("@babel/traverse").default,postcss=require("postcss");
const source=fs.readFileSync("src/components.jsx","utf8");
const ast=parser.parse(source,{sourceType:"module",plugins:["jsx"]});
let program;
traverse(ast,{Program(p){program=p;p.stop()}});
const names={glass:"GlassDissolveCard",swap:"CardSwap",folders:"ImageFolders",tilt:"TiltCard",magnetic:"MagneticButton",dock:"Dock",segmented:"SegmentedControl",spread:"CircularSpread",accordion:"ImageAccordion",lens:"ImageLens",trail:"ImageTrail"};
const css=postcss.parse(fs.readFileSync("src/motif-components.css","utf8"));
const dir="src/portable";fs.mkdirSync(dir,{recursive:true});
function statement(binding){
  let p=binding.path;
  while(p.parentPath&&!p.parentPath.isProgram())p=p.parentPath;
  return p;
}
for(const [id,name] of Object.entries(names)){
  const chosen=new Map();
  function visit(key){
    const binding=program.scope.getBinding(key);
    if(!binding||binding.path.isImportSpecifier()||binding.path.isImportDefaultSpecifier())return;
    const p=statement(binding);
    if(chosen.has(p.node.start))return;
    chosen.set(p.node.start,p.node);
    const collect=q=>{const b=q.scope.getBinding(q.node.name);if(b&&b.scope===program.scope)visit(q.node.name)};
    p.traverse({ReferencedIdentifier:collect,JSXIdentifier(q){
      if(/^[A-Z]/.test(q.node.name)&&(q.parentPath.isJSXOpeningElement()||q.parentPath.isJSXClosingElement()))collect(q)
    }});
  }
  visit(name);
  const imports=program.node.body.filter(n=>n.type==="ImportDeclaration").map(n=>source.slice(n.start,n.end));
  const body=[...chosen.values()].sort((a,b)=>a.start-b.start).map(n=>source.slice(n.start,n.end));
  if(!body.length)throw Error("Missing "+name);
  fs.writeFileSync(path.join(dir,id+".jsx"),[...imports,...body].join("\n\n")+"\n");
  const out=postcss.root();
  css.walkRules(rule=>{
    const selectors=rule.selectors.filter(s=>s.includes(".stage-preview."+id)||s.startsWith(".motif-preview")||(id==="folders"&&s.startsWith(".image-folder"))||(id==="segmented"&&s.startsWith(".segmented-control")));
    if(selectors.length)out.append(rule.clone({selector:selectors.join(",")}));
  });
  fs.writeFileSync(path.join(dir,id+".css"),out.toString());
}

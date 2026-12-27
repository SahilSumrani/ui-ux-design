const fs=require("node:fs");
const postcss=require("postcss");
const root=postcss.parse(fs.readFileSync("src/style.css","utf8"));
const out=postcss.root();
root.walkRules(rule=>{
  const selectors=rule.selectors.filter(s=>/\.stage-preview\.|^\.image-folder|^\.segmented-control/.test(s));
  if(!selectors.length)return;
  const copy=rule.clone({selector:selectors.join(",")});
  out.append(copy);
});
out.prepend(postcss.parse(".motif-preview{position:relative;display:grid;place-items:center;min-height:420px;overflow:hidden;background:#161616;color:#eee}.motif-preview img{display:block}.motif-preview button{font:inherit;cursor:pointer}").nodes);
fs.writeFileSync("src/motif-components.css",out.toString());

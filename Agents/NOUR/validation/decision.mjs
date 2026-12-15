function validateDecision(d) {
  const errors=[];
  const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const str=x=>typeof x==="string"&&x.trim().length>0;
  const list=x=>Array.isArray(x)&&x.every(str);
  const verified=e=>obj(e)&&e.status==="VERIFIED"&&str(e.source)&&str(e.revision)&&str(e.observation);
  if(!obj(d)) return {ok:false,errors:["INVALID_INPUT"]};
  const stages=["inspect","implement","publish","merge","deploy","migrate","infrastructure","destructive","spend","report"];
  const keys=["stage","action","scope","authority","evidence","holds","independentWork","claims","candidate"];
  if(Object.keys(d).some(k=>!keys.includes(k))) errors.push("UNKNOWN_FIELD");
  if(!stages.includes(d.stage)||!str(d.action)||!str(d.scope)) errors.push("INVALID_DECISION");
  if(!obj(d.authority)||!str(d.authority.source)||!list(d.authority.stages)||!d.authority.stages.includes(d.stage)||d.authority.confirmed!==true) errors.push("AUTHORITY_MISSING");
  if(!Array.isArray(d.evidence)||!d.evidence.length||!d.evidence.every(verified)) errors.push("VERIFIED_EVIDENCE_MISSING");
  if(!Array.isArray(d.holds)||!list(d.independentWork)) errors.push("WORK_PARTITION_MISSING");
  else for(const h of d.holds) {
    if(!obj(h)||!str(h.scope)||!str(h.reason)||!stages.includes(h.stage)||!verified(h.evidence)) {errors.push("UNSUPPORTED_HOLD");continue;}
    if(h.scope==="*"||h.scope===d.scope) {
      if(h.allWorkBlocked!==true||!verified(h.noIndependentWorkEvidence)||d.independentWork.length) errors.push("BLANKET_HOLD");
    }
    if(h.kind==="publication"&&h.stage==="implement") errors.push("PUBLICATION_IS_NOT_IMPLEMENTATION_BLOCKER");
    if(h.kind==="integration"&&h.stage==="implement") errors.push("INTEGRATION_IS_NOT_IMPLEMENTATION_BLOCKER");
    if(!["technical","ownership","authority","publication","integration","safety"].includes(h.kind)) errors.push("UNKNOWN_HOLD_KIND");
  }
  if(!Array.isArray(d.claims)) errors.push("CLAIMS_MISSING");
  else for(const c of d.claims) {
    if(!obj(c)||!str(c.state)||!["VERIFIED","REPORTED","INFERRED","HYPOTHESIS","HISTORICAL","UNKNOWN","UNVERIFIED"].includes(c.label)) {errors.push("INVALID_CLAIM");continue;}
    if(c.label==="VERIFIED"&&!verified(c.evidence)) errors.push("UNPROVEN_CLAIM");
    if(c.state==="SAVED"&&c.label==="VERIFIED"&&(!str(c.destination)||!str(c.version)||!verified(c.readback)||c.contentMatches!==true)) errors.push("SAVE_RECEIPT_INCOMPLETE");
    if(["IMPLEMENTED","TESTED","PUBLISHED","CI_VERIFIED","MERGED","DEPLOYED","RUNTIME_VERIFIED","ACCEPTED","SAVED"].includes(c.state)&&c.assertedComplete===true&&c.label!=="VERIFIED") errors.push("UNVERIFIED_COMPLETION");
  }
  if(d.stage==="merge"){
    const c=d.candidate;
    if(!obj(c)||!str(c.head)||!str(c.base)||c.ciHead!==c.head||c.ciPassed!==true||c.complete!==true||c.compatible!==true||c.triggersChecked!==true||!verified(c.review)) errors.push("MERGE_NOT_READY");
  }
  return {ok:errors.length===0,errors:[...new Set(errors)]};
}
export { validateDecision };

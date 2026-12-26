import { useState } from "react";
import { Modal } from "../components";
import { DatePicker } from "./DatePicker";
import { descendantIds, placementError, type Placement } from "./model";
import { suggestDates } from "./suggestions";
import { durationInUnits, formatDateRange } from "./dates";
import { duplicateBranch } from "./planActions";
export function DuplicateWeekDialog({entry, entries, onClose, onSave, error}: { entry: Placement; entries: Placement[]; onClose: () => void; onSave: (start: string) => boolean; error: string }) {
 const parent=entries.find(e=>e.id===entry.parentId);
 const suggestion=suggestDates({level:"micro",preferredDay:entry.end,durationDays:durationInUnits(entry.start,entry.end,"days"),entries,minDate:parent?.start,maxDate:parent?.end});
 const [start,setStart]=useState(suggestion.start ?? entry.start);
 let copies:Placement[]=[], invalid="";
 try {
  let counter=0;
  copies=duplicateBranch(entries,entry.id,start,()=> "preview-"+entry.id+"-"+counter++);
  const next=[...entries,...copies];
  invalid=copies.map(e=>placementError(e,next)).find(Boolean) ?? "";
 } catch { invalid="Choose a valid date range."; }
 const root=copies.find(e=>e.level==="micro");
 return <Modal variant="notice" label="Duplicate week" onClose={onClose}><div className="plan-move-block">
  <h2>Duplicate week</h2><p className="plan-move-original">Copy this week and its sessions. Completion checks are cleared.</p>
  <label htmlFor="duplicate-start">New start date</label><DatePicker id="duplicate-start" label="New start date" value={start} min={parent?.start} max={parent?.end} onChange={setStart} />
  {root && <div className="plan-move-preview"><p>{formatDateRange(root.start,root.end)}</p><small>{descendantIds(entries,entry.id).size-1} sessions will be copied</small></div>}
  {invalid && <p role="alert">{invalid}</p>}{error && <p role="alert">{error}</p>}
  {suggestion.status==="available" && suggestion.start!==start && <button type="button" className="text-action" onClick={()=>setStart(suggestion.start!)}>Use available dates</button>}
  <div className="preview-select-row"><button type="button" className="text-action" disabled={!!invalid} onClick={()=>{if(onSave(start)) onClose();}}>Duplicate week</button></div>
 </div></Modal>;
}
